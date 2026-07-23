// utils/index.ts

/**
 * Compresses an image in base64 format using HTML Canvas.
 * It resizes the image to a smaller thumbnail (width default 150px)
 * and reduces quality to minimize localStorage consumption.
 */
export function compressImage(base64Str: string, maxWidth = 150): Promise<string> {
    return new Promise((resolve) => {
        if (typeof window === 'undefined') {
            return resolve(base64Str.slice(0, 500)); // Fallback if called on server
        }

        const img = new Image();
        img.src = base64Str;
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const scale = maxWidth / img.width;
                const width = maxWidth;
                const height = img.height * scale;

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return resolve(base64Str.slice(0, 500));
                }

                ctx.drawImage(img, 0, 0, width, height);
                // Export as low quality jpeg
                const compressed = canvas.toDataURL('image/jpeg', 0.6);
                resolve(compressed);
            } catch (err) {
                console.error("Compression failed", err);
                resolve(base64Str.slice(0, 500));
            }
        };
        img.onerror = (err) => {
            console.error("Failed to load image for compression", err);
            resolve(base64Str.slice(0, 500));
        };
    });
}

/**
 * Maps WMO Weather Codes to a user-friendly string description.
 * WMO code reference: https://open-meteo.com/en/docs
 */
export function getWeatherDescription(code: number): string {
    if (code === 0) return "Clear sky";
    if ([1, 2, 3].includes(code)) return "Mainly clear / Partly cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle / Light rain";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rainy";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snowy";
    if ([95, 96, 99].includes(code)) return "Thunderstorms";
    return "Moderate weather";
}
