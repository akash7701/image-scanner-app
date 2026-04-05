from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
from PIL.ExifTags import TAGS
import numpy as np
import io
import base64
import time
import os

app = Flask(__name__)
CORS(app)

def scan_image(image_bytes):
    """Perform actual image analysis using Pillow + NumPy."""
    img = Image.open(io.BytesIO(image_bytes))
    img_array = np.array(img)

    # Basic image metadata
    width, height = img.size
    mode = img.mode
    format_ = img.format or "Unknown"

    # Color channel analysis
    channels = {}
    if img_array.ndim == 3:
        channel_names = ['Red', 'Green', 'Blue'] if img_array.shape[2] >= 3 else ['Gray']
        for i, name in enumerate(channel_names[:img_array.shape[2]]):
            ch = img_array[:, :, i]
            channels[name] = {
                "mean": round(float(np.mean(ch)), 2),
                "std_dev": round(float(np.std(ch)), 2),
                "min": int(np.min(ch)),
                "max": int(np.max(ch)),
            }
    else:
        channels["Grayscale"] = {
            "mean": round(float(np.mean(img_array)), 2),
            "std_dev": round(float(np.std(img_array)), 2),
            "min": int(np.min(img_array)),
            "max": int(np.max(img_array)),
        }

    # Brightness & contrast
    gray = img.convert("L")
    gray_array = np.array(gray)
    brightness = round(float(np.mean(gray_array)), 2)
    contrast = round(float(np.std(gray_array)), 2)

    # Dominant color
    pixels = img.convert("RGB").getdata()
    pixel_list = list(pixels)
    avg_color = tuple(
        round(sum(p[i] for p in pixel_list) / len(pixel_list))
        for i in range(3)
    )
    dominant_hex = "#{:02x}{:02x}{:02x}".format(*avg_color)

    # File size estimate
    file_size_kb = round(len(image_bytes) / 1024, 2)

    # EXIF data (if any)
    exif_data = {}
    try:
        raw_exif = img._getexif()
        if raw_exif:
            for tag_id, value in raw_exif.items():
                tag = TAGS.get(tag_id, tag_id)
                if isinstance(value, (str, int, float)):
                    exif_data[str(tag)] = str(value)
    except Exception:
        exif_data = {"note": "No EXIF data found"}

    return {
        "metadata": {
            "width_px": width,
            "height_px": height,
            "aspect_ratio": round(width / height, 3),
            "mode": mode,
            "format": format_,
            "file_size_kb": file_size_kb,
            "total_pixels": width * height,
        },
        "color_analysis": {
            "channels": channels,
            "dominant_color_hex": dominant_hex,
            "dominant_color_rgb": list(avg_color),
            "brightness_score": brightness,
            "contrast_score": contrast,
            "brightness_label": (
                "Dark" if brightness < 85
                else "Normal" if brightness < 170
                else "Bright"
            ),
        },
        "exif": exif_data,
        "scan_timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
    }


@app.route("/scan", methods=["POST"])
def scan():
    try:
        data = request.get_json()
        if not data or "image" not in data:
            return jsonify({"error": "No image provided"}), 400

        # Decode base64 image
        image_b64 = data["image"]
        if "," in image_b64:
            image_b64 = image_b64.split(",")[1]
        image_bytes = base64.b64decode(image_b64)

        result = scan_image(image_bytes)
        return jsonify({"success": True, "scan_result": result})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)