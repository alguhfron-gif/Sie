import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import {
  TOTAL_VIDEO_DURATION,
  GUIDE_NARRATION_AUDIO_SRC,
  drawGuideVideoFrame,
} from './nominationGuideCanvas';

export interface ExportedVideoResult {
  blob: Blob;
  fileName: string;
  extension: 'mp4' | 'webm';
  mimeType: string;
  hasAudio: boolean;
}

export interface ExportVideoOptions {
  bannerImg?: HTMLImageElement | null;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

const VIDEO_WIDTH = 1280;
const VIDEO_HEIGHT = 720;
const VIDEO_FPS = 25;
const VIDEO_BITRATE = 2_200_000;
const AUDIO_BITRATE = 128_000;
const BASE_FILENAME = 'Video_Petunjuk_Pengisian_Nominasi_Alumni_Sidogiri';

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Ekspor video dibatalkan.', 'AbortError');
  }
}

function createAudioContextCompat(): AudioContext | null {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  return Ctx ? new Ctx() : null;
}

async function loadGuideAudioBuffer(): Promise<AudioBuffer | null> {
  try {
    const resp = await fetch(GUIDE_NARRATION_AUDIO_SRC);
    if (!resp.ok) return null;
    const arrayBuffer = await resp.arrayBuffer();
    const ctx = createAudioContextCompat();
    if (!ctx) return null;
    try {
      return await ctx.decodeAudioData(arrayBuffer);
    } finally {
      await ctx.close().catch(() => {});
    }
  } catch (err) {
    console.warn('Gagal memuat audio narasi panduan:', err);
    return null;
  }
}

/**
 * Fast off-real-time H.264 + AAC (.mp4) export using WebCodecs + mp4-muxer.
 */
async function exportMp4WithWebCodecs(
  { bannerImg, onProgress, signal }: ExportVideoOptions,
  audioBuffer: AudioBuffer | null,
  requireAudio: boolean
): Promise<ExportedVideoResult> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    throw new Error('WebCodecs VideoEncoder tidak tersedia di browser ini.');
  }

  const videoCodecCandidates = [
    'avc1.42001f',
    'avc1.42E01F',
    'avc1.4d002a',
    'avc1.640028',
  ];

  let supportedVideoCodec: string | null = null;
  for (const codec of videoCodecCandidates) {
    try {
      const support = await VideoEncoder.isConfigSupported({
        codec,
        width: VIDEO_WIDTH,
        height: VIDEO_HEIGHT,
        bitrate: VIDEO_BITRATE,
        framerate: VIDEO_FPS,
      });
      if (support.supported) {
        supportedVideoCodec = codec;
        break;
      }
    } catch {
      // Try next profile
    }
  }

  if (!supportedVideoCodec) {
    throw new Error('Codec H.264 WebCodecs tidak didukung.');
  }

  let useAudioTrack = false;
  if (audioBuffer) {
    if (
      typeof AudioEncoder !== 'undefined' &&
      typeof AudioData !== 'undefined'
    ) {
      try {
        const audioSupport = await AudioEncoder.isConfigSupported({
          codec: 'mp4a.40.2',
          sampleRate: audioBuffer.sampleRate,
          numberOfChannels: audioBuffer.numberOfChannels,
          bitrate: AUDIO_BITRATE,
        });
        useAudioTrack = Boolean(audioSupport.supported);
      } catch {
        useAudioTrack = false;
      }
    }

    if (!useAudioTrack && requireAudio) {
      throw new Error(
        'Encoder AAC WebCodecs tidak tersedia; beralih ke perekam dengan audio.'
      );
    }
  }

  throwIfAborted(signal);

  const canvas = document.createElement('canvas');
  canvas.width = VIDEO_WIDTH;
  canvas.height = VIDEO_HEIGHT;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Gagal menginisialisasi kanvas 2D untuk ekspor video.');
  }

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width: VIDEO_WIDTH,
      height: VIDEO_HEIGHT,
    },
    ...(useAudioTrack && audioBuffer
      ? {
          audio: {
            codec: 'aac',
            numberOfChannels: audioBuffer.numberOfChannels,
            sampleRate: audioBuffer.sampleRate,
          },
        }
      : {}),
    fastStart: 'in-memory',
  });

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  videoEncoder.configure({
    codec: supportedVideoCodec,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    bitrate: VIDEO_BITRATE,
    framerate: VIDEO_FPS,
    latencyMode: 'quality',
  });

  let audioEncoder: AudioEncoder | null = null;
  if (useAudioTrack && audioBuffer) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => {
        muxer.addAudioChunk(chunk, meta);
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure({
      codec: 'mp4a.40.2',
      sampleRate: audioBuffer.sampleRate,
      numberOfChannels: audioBuffer.numberOfChannels,
      bitrate: AUDIO_BITRATE,
    });
  }

  const totalFrames = Math.max(1, Math.round(TOTAL_VIDEO_DURATION * VIDEO_FPS));
  const frameDurationUs = Math.round(1_000_000 / VIDEO_FPS);

  try {
    // 1. Encode Video Frames
    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      throwIfAborted(signal);
      if (encoderError) throw encoderError;

      const tSec = Math.min(
        TOTAL_VIDEO_DURATION - 0.001,
        frameIdx / VIDEO_FPS
      );
      drawGuideVideoFrame(ctx, VIDEO_WIDTH, VIDEO_HEIGHT, tSec, bannerImg);

      while (videoEncoder.encodeQueueSize > 8) {
        throwIfAborted(signal);
        if (encoderError) throw encoderError;
        await yieldToBrowser();
      }

      const timestampUs = frameIdx * frameDurationUs;
      const frame = new VideoFrame(canvas, {
        timestamp: timestampUs,
        duration: frameDurationUs,
      });

      try {
        videoEncoder.encode(frame, {
          keyFrame: frameIdx % (VIDEO_FPS * 2) === 0,
        });
      } finally {
        frame.close();
      }

      if (frameIdx % 4 === 0 || frameIdx === totalFrames - 1) {
        const maxVideoPct = audioEncoder ? 82 : 95;
        onProgress?.(
          Math.min(maxVideoPct, Math.round(((frameIdx + 1) / totalFrames) * maxVideoPct))
        );
        await yieldToBrowser();
      }
    }

    // 2. Encode Audio Frames (AAC) if available
    if (audioEncoder && audioBuffer) {
      const sampleRate = audioBuffer.sampleRate;
      const nChannels = audioBuffer.numberOfChannels;
      const maxSamples = Math.min(
        audioBuffer.length,
        Math.round(TOTAL_VIDEO_DURATION * sampleRate)
      );
      const chunkSamples = 2048;
      const channelArrays: Float32Array[] = [];
      for (let ch = 0; ch < nChannels; ch++) {
        channelArrays.push(audioBuffer.getChannelData(ch));
      }

      for (let offset = 0; offset < maxSamples; offset += chunkSamples) {
        throwIfAborted(signal);
        if (encoderError) throw encoderError;

        const count = Math.min(chunkSamples, maxSamples - offset);
        const planar = new Float32Array(count * nChannels);
        for (let ch = 0; ch < nChannels; ch++) {
          planar.set(
            channelArrays[ch].subarray(offset, offset + count),
            ch * count
          );
        }

        while (audioEncoder.encodeQueueSize > 16) {
          throwIfAborted(signal);
          if (encoderError) throw encoderError;
          await yieldToBrowser();
        }

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: count,
          numberOfChannels: nChannels,
          timestamp: Math.round((offset * 1_000_000) / sampleRate),
          data: planar,
        });

        try {
          audioEncoder.encode(audioData);
        } finally {
          audioData.close();
        }

        if ((offset / chunkSamples) % 12 === 0) {
          onProgress?.(
            82 + Math.min(14, Math.round(((offset + count) / maxSamples) * 14))
          );
          await yieldToBrowser();
        }
      }
    }

    throwIfAborted(signal);
    await videoEncoder.flush();
    if (audioEncoder) {
      await audioEncoder.flush();
    }
    if (encoderError) throw encoderError;

    muxer.finalize();
    const buffer = target.buffer;
    if (!buffer || buffer.byteLength === 0) {
      throw new Error('Hasil file MP4 kosong.');
    }

    onProgress?.(100);

    const blob = new Blob([buffer], { type: 'video/mp4' });
    return {
      blob,
      fileName: `${BASE_FILENAME}.mp4`,
      extension: 'mp4',
      mimeType: 'video/mp4',
      hasAudio: Boolean(audioEncoder),
    };
  } finally {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      // Ignore close error
    }
    try {
      if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      // Ignore close error
    }
  }
}

/**
 * Fallback export using a DOM-mounted canvas + requestAnimationFrame + AudioContext + MediaRecorder.
 * Mixes narration AudioBuffer directly into the MediaStream without playing out loud during export.
 */
async function exportWithDomMediaRecorder(
  { bannerImg, onProgress, signal }: ExportVideoOptions,
  audioBuffer: AudioBuffer | null
): Promise<ExportedVideoResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error(
      'Browser Anda belum mendukung perekaman video langsung. Silakan gunakan tombol Unduh Gambar Poster (.png).'
    );
  }

  const canvas = document.createElement('canvas');
  canvas.width = VIDEO_WIDTH;
  canvas.height = VIDEO_HEIGHT;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.left = '-9999px';
  canvas.style.top = '-9999px';
  canvas.style.width = `${VIDEO_WIDTH}px`;
  canvas.style.height = `${VIDEO_HEIGHT}px`;
  canvas.style.opacity = '0.01';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '-1';

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx || typeof canvas.captureStream !== 'function') {
    throw new Error(
      'Perangkat Anda belum mendukung ekspor stream video canvas. Silakan gunakan Gambar Poster (.png).'
    );
  }

  document.body.appendChild(canvas);

  const canvasStream = canvas.captureStream(VIDEO_FPS);
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let hasAudio = false;
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  if (audioBuffer) {
    try {
      audioCtx = createAudioContextCompat();
      if (audioCtx) {
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }
        const dest = audioCtx.createMediaStreamDestination();
        const silentGain = audioCtx.createGain();
        silentGain.gain.value = 0;
        silentGain.connect(audioCtx.destination);

        audioSource = audioCtx.createBufferSource();
        audioSource.buffer = audioBuffer;
        audioSource.connect(dest);
        audioSource.connect(silentGain);

        const audioTracks = dest.stream.getAudioTracks();
        if (audioTracks.length > 0) {
          combinedTracks.push(...audioTracks);
          hasAudio = true;
        }
      }
    } catch (err) {
      console.warn('AudioContext stream mix warning:', err);
    }
  }

  const stream = new MediaStream(combinedTracks);

  const mimeCandidates = hasAudio
    ? [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]
    : [
        'video/mp4;codecs=avc1',
        'video/mp4',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
  const supportedMime =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  return new Promise((resolve, reject) => {
    let recorder: MediaRecorder;
    try {
      recorder = supportedMime
        ? new MediaRecorder(stream, {
            mimeType: supportedMime,
            videoBitsPerSecond: VIDEO_BITRATE,
            ...(hasAudio ? { audioBitsPerSecond: AUDIO_BITRATE } : {}),
          })
        : new MediaRecorder(stream);
    } catch (err) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      stream.getTracks().forEach((t) => t.stop());
      if (audioCtx) audioCtx.close().catch(() => {});
      reject(err instanceof Error ? err : new Error('Gagal memulai perekam video.'));
      return;
    }

    const chunks: BlobPart[] = [];
    let rafId: number | null = null;
    let stopTimeoutId: number | null = null;
    let cleanedUp = false;

    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (stopTimeoutId !== null) window.clearTimeout(stopTimeoutId);
      try {
        audioSource?.stop();
      } catch {
        // Ignore stop errors
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      stream.getTracks().forEach((t) => t.stop());
      canvasStream.getTracks().forEach((t) => t.stop());
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      signal?.removeEventListener('abort', handleAbort);
    };

    const handleAbort = () => {
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // Ignore stop errors
      }
      cleanup();
      reject(new DOMException('Ekspor video dibatalkan.', 'AbortError'));
    };

    if (signal?.aborted) {
      cleanup();
      reject(new DOMException('Ekspor video dibatalkan.', 'AbortError'));
      return;
    }
    signal?.addEventListener('abort', handleAbort, { once: true });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data);
      }
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('Terjadi gangguan saat merekam video di browser.'));
    };

    recorder.onstop = () => {
      if (signal?.aborted) {
        cleanup();
        return;
      }

      const finalMime = recorder.mimeType || supportedMime || 'video/webm';
      const isMp4 = finalMime.toLowerCase().includes('mp4');
      const blob = new Blob(chunks, { type: finalMime });
      cleanup();

      if (chunks.length === 0 || blob.size === 0) {
        reject(
          new Error(
            'File video yang dihasilkan kosong. Silakan coba lagi atau gunakan Unduh Gambar Poster (.png).'
          )
        );
        return;
      }

      onProgress?.(100);
      resolve({
        blob,
        fileName: `${BASE_FILENAME}.${isMp4 ? 'mp4' : 'webm'}`,
        extension: isMp4 ? 'mp4' : 'webm',
        mimeType: finalMime,
        hasAudio,
      });
    };

    drawGuideVideoFrame(ctx, VIDEO_WIDTH, VIDEO_HEIGHT, 0, bannerImg);

    requestAnimationFrame(() => {
      if (signal?.aborted) return;
      try {
        recorder.start(250);
        if (audioSource) {
          audioSource.start(0);
        }
      } catch (err) {
        cleanup();
        reject(err instanceof Error ? err : new Error('Gagal memulai perekaman video.'));
        return;
      }

      const startedAt = performance.now();
      let finishing = false;

      const tick = () => {
        if (signal?.aborted || finishing) return;
        const recTime = (performance.now() - startedAt) / 1000;

        if (recTime >= TOTAL_VIDEO_DURATION) {
          finishing = true;
          drawGuideVideoFrame(
            ctx,
            VIDEO_WIDTH,
            VIDEO_HEIGHT,
            TOTAL_VIDEO_DURATION - 0.02,
            bannerImg
          );
          onProgress?.(99);
          stopTimeoutId = window.setTimeout(() => {
            if (recorder.state !== 'inactive') {
              try {
                recorder.stop();
              } catch {
                cleanup();
              }
            }
          }, 260);
          return;
        }

        drawGuideVideoFrame(ctx, VIDEO_WIDTH, VIDEO_HEIGHT, recTime, bannerImg);
        onProgress?.(
          Math.min(98, Math.round((recTime / TOTAL_VIDEO_DURATION) * 98))
        );
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    });
  });
}

/**
 * Generates a downloadable tutorial video file with synchronized Indonesian narration audio.
 */
export async function exportGuideTutorialVideo(
  options: ExportVideoOptions
): Promise<ExportedVideoResult> {
  const audioBuffer = await loadGuideAudioBuffer();
  throwIfAborted(options.signal);

  // 1. Try fast universal MP4 with WebCodecs Video + AAC Audio
  try {
    return await exportMp4WithWebCodecs(options, audioBuffer, true);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    console.warn('WebCodecs MP4+AAC fallback to MediaRecorder with audio:', err);
  }

  // 2. Fallback to DOM MediaRecorder combining Canvas + AudioBufferSourceNode
  try {
    return await exportWithDomMediaRecorder(options, audioBuffer);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    console.warn('MediaRecorder fallback notice:', err);
    // 3. Final fallback: WebCodecs video-only if MediaRecorder also unavailable
    return exportMp4WithWebCodecs(options, null, false);
  }
}

export function formatFileSizeLabel(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
