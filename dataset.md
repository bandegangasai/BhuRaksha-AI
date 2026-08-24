# BhuRaksha AI — Indian Road Damage Dataset Documentation

This document outlines the computer-vision datasets, annotation standards, and evaluation benchmarks used to develop and validate **BhuRaksha AI (भूरक्षा AI)** for Indian road conditions.

---

## 1. Supported Public Datasets

### A. Road Damage Detection Challenge (RDD2022 / RDD2020)
- **Source**: Global Road Damage Detection Challenge (Institute of Industrial Science, University of Tokyo)
- **Indian Subset**: 13,200+ annotated smartphone and dashcam images captured across Indian urban arterials, national highways, and state highways.
- **License**: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0).
- **Format**: Pascal VOC XML / YOLO TXT bounding box format.
- **Classes**:
  - `D00`: Longitudinal Linear Cracks (लंबी दरार)
  - `D10`: Transverse Linear Cracks (आड़ी दरार)
  - `D20`: Alligator / Fatigue Web Cracks (मगरमच्छ जैसी दरारें)
  - `D40`: Potholes / Severe Cavities (गड्ढे / खड्डे / గుంతలు)

### B. CRDDC (Crowdsensing Road Defect Dataset)
- **Source**: Crowdsourced Indian municipal road distress repository.
- **Samples**: 8,500 annotated frames covering monsoon waterlogging and two-wheeler hazards.
- **License**: Research & Academic Use Permitted.

---

## 2. India-Specific Environmental Contexts

BhuRaksha AI incorporates augmentations and domain adaptation specifically for:
1. **Monsoon Waterlogging**: Submerged potholes where water reflection obscures crater depth.
2. **Low-Light / Night Roads**: Unlit rural and state highway corridors where two-wheelers rely solely on headlight illumination.
3. **Complex Traffic Composition**: High density of motorcycles, auto-rickshaws, buses, and commercial heavy axle trucks.
4. **Varying Surface Layers**: Dense Bituminous Macadam (DBM), Cement Concrete (PQC), and Paver blocks.

---

## 3. Class Taxonomy & Metric Weights

| Defect Class | Display Name | Depth Range (cm) | Severity Weight | 2-Wheeler Risk (0-10) |
|---|---|---|---|---|
| `pothole` | Standard Asphalt Pothole | 3.0 – 15.0 cm | 1.4x | 8.5 |
| `waterlogged_pothole` | Submerged Water Hazard | 5.0 – 20.0 cm | 1.8x | 9.8 |
| `alligator_crack` | Structural Fatigue Cracks | 1.0 – 3.5 cm | 1.1x | 5.0 |
| `longitudinal_crack` | Linear Joint Separation | 0.8 – 2.5 cm | 0.9x | 4.2 |
| `open_manhole` | Sunken / Damaged Manhole | 15.0 – 60.0 cm | 2.0x | 10.0 |
| `debris` | Construction Material Spill | 2.0 – 12.0 cm | 1.0x | 7.0 |

---

## 4. How to Obtain and Prepare Datasets

1. **Download RDD2022**:
   ```bash
   # Download the official RDD2022 release from the challenge portal:
   # https://crddc2022.sekilab.global/
   ```
2. **Convert to YOLO / BhuRaksha Format**:
   ```bash
   python scripts/convert_rdd_to_yolo.py --input-dir /path/to/RDD2022_India --output-dir ./data/processed
   ```
3. **Train / Fine-tune BhuRaksha-EdgeVision**:
   ```bash
   yolo detect train data=./data/processed/data.yaml model=yolov8m.pt epochs=100 imgsz=640 batch=16
   ```

---

## 5. Responsible AI & Licensing Disclaimers

> [!IMPORTANT]
> - **Redistribution**: BhuRaksha AI does not redistribute copyrighted proprietary dataset binaries in source control. Users must accept original dataset licenses prior to commercial training.
> - **Operational Boundary**: AI-detected surface defects and volumetric depth estimations are decision-support metrics and must be validated by municipal road engineers before issuing physical contract payments.
