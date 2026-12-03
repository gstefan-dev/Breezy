export async function computeHash(file: File): Promise<string> {
    const hashBuffer = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

export async function getAudioDuration(file: File): Promise<number> {
    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(await file.arrayBuffer());
    return Math.round(audioBuffer.duration);
}

// Reads an audio file and returns its loudness as values from 0 to 1.
export async function getAudioPeaks(file: File, count = 200): Promise<number[]> {
    const context = new AudioContext();
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    await context.close();

    const samples = audio.getChannelData(0);
    const blockSize = Math.floor(samples.length / count);
    const peaks: number[] = [];

    for (let i = 0; i < count; i++) {
        let max = 0;
        for (let j = i * blockSize; j < (i + 1) * blockSize; j++) {
            max = Math.max(max, Math.abs(samples[j]));
        }
        peaks.push(max);
    }

    const loudest = Math.max(...peaks) || 1;
    return peaks.map((p) => p / loudest); // scale so the loudest bar is 1
}