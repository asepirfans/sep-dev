import { db } from "./index";
import { projects, technologies, projectTechnologies, projectMedia, siteSettings } from "./schema";
import { sql } from "drizzle-orm";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function seed() {
  console.log("Seeding database with Asep Irfan Setiawan's portfolio data...");

  // 1. Clear existing data
  await db.delete(projectTechnologies);
  await db.delete(projectMedia);
  await db.delete(projects);
  await db.delete(technologies);
  await db.delete(siteSettings);

  console.log("Cleared old records.");

  // 2. Insert Site Settings
  await db.insert(siteSettings).values([
    {
      key: "profile",
      value: {
        name: "Asep Irfan Setiawan",
        title: "Software & Automation Engineer",
        bio: "I design and build reliable software systems, automation workflows, and internal tools that reduce repetitive work and turn operational problems into maintainable engineering solutions.",
        email: "asepirfans.9c@gmail.com",
        phone: "+62 821-2816-5732",
        location: "Garut, West Java, Indonesia",
        linkedin: "https://linkedin.com/in/asepirfans",
        github: "https://github.com/asepirfans",
        resumeUrl: "/CV_Asep_Irfan_Setiawan.pdf",
        availability: "Open to engineering collaborations, automation projects, and technical roles.",
      },
    },
  ]);

  // 3. Insert Technologies
  const techList = [
    // Automation & Hardware
    { name: "PLC (Mitsubishi, Omron, Siemens, LS)", slug: "plc", category: "Automation & Hardware" },
    { name: "Modbus Protocol (RTU/TCP)", slug: "modbus", category: "Automation & Hardware" },
    { name: "ESP32 & Microcontrollers", slug: "esp32", category: "Automation & Hardware" },
    { name: "Raspberry Pi", slug: "raspberry-pi", category: "Automation & Hardware" },
    { name: "Industrial Electrical Wiring & Safety", slug: "electrical-wiring", category: "Automation & Hardware" },
    { name: "CX-Programmer & GX-Works", slug: "plc-ide", category: "Automation & Hardware" },
    
    // Software & AI
    { name: "Python", slug: "python", category: "Software & AI" },
    { name: "Computer Vision (OpenCV, YOLO)", slug: "computer-vision", category: "Software & AI" },
    { name: "OCR (Optical Character Recognition)", slug: "ocr", category: "Software & AI" },
    { name: "FastAPI", slug: "fastapi", category: "Software & AI" },
    { name: "Flask", slug: "flask", category: "Software & AI" },
    { name: "Next.js", slug: "nextjs", category: "Software & AI" },
    { name: "TypeScript", slug: "typescript", category: "Software & AI" },
    { name: "Node.js", slug: "nodejs", category: "Software & AI" },
    { name: "Tailwind CSS", slug: "tailwindcss", category: "Software & AI" },
    { name: "Tkinter (Desktop GUI)", slug: "tkinter", category: "Software & AI" },
    
    // Databases & Cloud
    { name: "PostgreSQL", slug: "postgresql", category: "Databases & Cloud" },
    { name: "MySQL", slug: "mysql", category: "Databases & Cloud" },
    { name: "Google Cloud Run", slug: "gcp-cloud-run", category: "Databases & Cloud" },
    { name: "Docker", slug: "docker", category: "Databases & Cloud" },
    { name: "GitHub Actions CI/CD", slug: "github-actions", category: "Databases & Cloud" },
    { name: "Supabase", slug: "supabase", category: "Databases & Cloud" },
  ];

  const insertedTechs = await db.insert(technologies).values(techList).returning();
  const techMap = new Map(insertedTechs.map((t) => [t.slug, t.id]));
  console.log(`Inserted ${insertedTechs.length} technologies.`);

  // 4. Projects from Asep's CV (Categories: IOT, PLC, WEB, AI)
  const projectData = [
    {
      title: "Automated Escape Detection: Industrial OCR Inspection System",
      slug: "automated-escape-detection-ocr",
      excerpt: "Real-time OCR inspection system that reads and verifies setting parameters on remote control LCD screens, reducing defect escapes from multiple per week to 0–1.",
      overview: "At PT Samjin Indonesia, remote controls manufactured with customizable multi-language LCD displays require precise verification of initial parameter strings before final packaging. This production-line automated optical character recognition (OCR) system reads, segments, and validates LCD text against work-order databases at line speeds under 450ms.",
      problem: "Manual visual inspection by assembly operators resulted in periodic escape rates (several defective or misconfigured units per week slipping into subsequent lines) due to eye fatigue, ambient glare, and subtle segment variations in Japanese/English characters.",
      goals: "1. Automate 100% of remote control LCD screen text verification.\n2. Maintain cycle time under 500ms per unit to match production conveyor speed.\n3. Achieve zero false passes and under 0.1% false rejects.\n4. Log all inspection snapshots with timestamps and batch identifiers for complete traceability.",
      responsibilities: "• End-to-end system architecture (optics, preprocessing, inference engine, PLC actuator integration).\n• Development of custom OpenCV image enhancement & adaptive thresholding pipeline.\n• Python desktop application interface with live camera feed and pass/fail indicators.\n• Hardware integration with Mitsubishi PLC via Modbus/digital I/O for automatic pneumatic rejection.",
      architecture: `\`\`\`
[Conveyor / Photocell Sensor]
             │ (Hardware Trigger)
             ▼
[Industrial USB3 Camera + Ring Diffuser]
             │ (Raw Image Stream)
             ▼
[Python Processing Node]
  ├─ Perspective Transform & ROI Cropping
  ├─ Contrast Enhancement & Binarization
  ├─ OCR Extraction & String Normalization
  └─ Database Work Order Comparison
             │
     ┌───────┴───────┐
     ▼               ▼
[Pass: Conveyor OK] [Fail: Modbus -> PLC Rejection Arm + Alarm]
\`\`\``,
      engineeringDecisions: "• **Edge Inference vs Cloud API**: Deployed a lightweight local OCR pipeline rather than cloud vision APIs to eliminate network latency, guarantee 100% uptime on closed factory networks, and keep cycle times strictly below 450ms.\n• **Dual-Region Verification**: Implemented multi-stage region-of-interest (ROI) masking to separate icon segments (battery, signal bars) from dynamic alphanumeric strings, preventing false positives from icon noise.\n• **Adaptive Lighting Calibration**: Designed software-driven auto-exposure calibration to compensate for ambient factory lighting shifts across day and night shifts.",
      challenges: "• Low contrast LCD segment rendering under variable ambient lighting.\n• Conveyor vibration causing slight rotational skew of the remote control within the mechanical jig.\n• Stringent sub-500ms cycle time limit.",
      solution: "Engineered an automatic homography-based perspective alignment algorithm using 4 registration corner marks on the jig. Applied CLAHE (Contrast Limited Adaptive Histogram Equalization) before Otsu binarization, guaranteeing robust character segmentation even under low-contrast conditions.",
      automationDetails: "• **Trigger**: High-precision optical diffuse sensor detects part seated in jig.\n• **Acquisition**: Hardware strobe triggers industrial camera capture.\n• **Processing**: OCR string extracted, trimmed, and compared to target recipe loaded from the local shift database.\n• **Action**: If mismatch detected, signal sent to PLC register within 50ms to fire pneumatic ejector pin into lockbox.\n• **Audit Trail**: Defect image stored locally with timestamp, shift ID, and barcode.",
      performance: "• Defect escapes reduced from multiple weekly incidents to 0–1.\n• Total inspection cycle time: 420ms (well within the 500ms takt limit).\n• Zero unhandled application crashes across months of 24/7 production operation.",
      outcome: "Completely modernized the LCD inspection station at PT Samjin Indonesia. The system eliminated customer quality claims related to LCD settings, directly contributing to Asep being awarded **Best Employee 2025 (Digitalization & Automation)**.",
      lessonsLearned: "Industrial automation demands defensive programming against noisy electrical signals and mechanical variances. Physical jig tolerance and lighting geometry matter as much as the algorithm itself.",
      category: "AI",
      role: "Automation & Software Engineer",
      year: 2024,
      status: "published" as const,
      featured: true,
      displayOrder: 1,
      coverImageUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: null,
      publishedAt: new Date("2024-11-01T08:00:00Z"),
      techSlugs: ["python", "computer-vision", "ocr", "plc", "modbus", "tkinter", "postgresql"],
    },
    {
      title: "AI/ML Quality Inspection: Computer Vision NG Defect Detection",
      slug: "aiml-quality-inspection-ng-detection",
      excerpt: "Deep learning computer vision model (YOLOv8) deployed to automatically detect and classify NG (defective) components and surface flaws on high-volume production lines.",
      overview: "An automated visual inspection system powered by fine-tuned deep learning object detection models. The system inspects manufactured parts in real time, detecting missing screws, solder bridges, cosmetic scratches, and structural deformities that previously bypassed manual operator checks.",
      problem: "High-speed assembly lines produce thousands of units per shift. Human operators inspecting micro-components suffer from fatigue over 8-hour shifts, leading to inconsistent quality standards and unrecorded micro-defects.",
      goals: "1. Detect 4 distinct defect classes (Missing Part, Solder Bridge, Scratch, Misalignment) in real-time video stream.\n2. Achieve >95% Mean Average Precision (mAP@0.5).\n3. Provide continuous telemetry on defect frequency to maintenance engineers.",
      responsibilities: "• Curated and labeled 3,500+ industrial dataset images with synthetic data augmentation.\n• Trained and optimized YOLOv8 architecture for edge GPU deployment.\n• Integrated inference output with factory floor dashboard and audio-visual alarms.\n• Implemented automated image capture for continuous model retraining pipeline.",
      architecture: `\`\`\`
[Camera Stream (RTSP / USB3)]
             │
             ▼
[Inference Worker (YOLOv8 + TensorRT)]
  ├─ Bounding Box Detection
  ├─ Defect Confidence Filtering (>0.85)
  └─ Real-Time Telemetry Stream (WebSockets)
             │
     ┌───────┴───────┐
     ▼               ▼
[Shop Floor UI]  [Database Defect Log]
(Operator Alert) (PostgreSQL + Metrics)
\`\`\``,
      engineeringDecisions: "• **YOLOv8 with TensorRT FP16 Optimization**: Chose YOLOv8 over heavy two-stage detectors (Faster R-CNN) to maintain 60 FPS throughput on mid-range edge GPUs.\n• **Negative-Mining Pipeline**: Continuously saved borderline edge cases (0.4–0.7 confidence) into an active-learning pool for weekly retraining.",
      challenges: "• High intra-class variance in scratch textures on metallic and matte plastic surfaces.\n• Imbalanced dataset with far fewer defective samples compared to pristine products.",
      solution: "Utilized Albumentations for realistic synthetic shadow, glare, and blur augmentation. Applied focal loss and class re-weighting during training to prioritize rare defect categories.",
      automationDetails: "• **Continuous Stream Processing**: Frame buffer analyzed at 60 FPS.\n• **Threshold Trigger**: Detection of any class with confidence >0.85 immediately triggers digital output relay to halt conveyor or flag pallet ID.\n• **Analytics**: Defect frequency grouped by station and shift to pinpoint faulty feeder machines.",
      performance: "• Achieved 96.4% mAP@0.5 on production test dataset.\n• Defect escapes caught before packaging stage increased by 88%.\n• Inference latency: 16ms per frame on edge hardware.",
      outcome: "Transformed quality control from an intermittent post-process check into an instantaneous inline safeguard, safeguarding client delivery standards.",
      lessonsLearned: "Real-world dataset curation and domain-specific lighting setup represent 80% of successful computer vision deployment in industrial environments.",
      category: "AI",
      role: "Automation & Software Engineer",
      year: 2024,
      status: "published" as const,
      featured: true,
      displayOrder: 2,
      coverImageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: null,
      publishedAt: new Date("2024-12-15T08:00:00Z"),
      techSlugs: ["python", "computer-vision", "fastapi", "postgresql", "docker"],
    },
    {
      title: "Autonomous Mobile Archive Cabinet Robot System",
      slug: "autonomous-mobile-archive-cabinet-robot",
      excerpt: "Electromechanical robotic archive system integrating PLC motion control, Raspberry Pi hardware-software bridging, and RESTful APIs for automated document retrieval.",
      overview: "Developed for PT Samudra Teknologi Pertiwi, this autonomous mobile archive cabinet system automates physical document storage and retrieval. The project combines electromechanical motion mechanisms, industrial PLC controllers, microcomputer bridges, and a centralized web API.",
      problem: "Large institutional archives required warehouse personnel to walk extensive distances to find and extract archived physical binders, leading to long retrieval queues, misplaced files, and workplace ergonomics issues.",
      goals: "1. Automate mechanical shelf movement and motorized cart positioning upon user request.\n2. Ensure 100% fail-safe electrical and physical collision protection.\n3. Provide REST APIs to integrate with existing institutional document management software.",
      responsibilities: "• System architecture and electrical safety wiring design.\n• PLC ladder logic programming for precision stepper/servo motor control.\n• Bidirectional Modbus communication bridge between Raspberry Pi and PLC.\n• Python Flask REST API server for cabinet localization, telemetry, and command dispatch.",
      architecture: `\`\`\`
[Web Interface / ERP System]
             │ (HTTP / REST)
             ▼
[Raspberry Pi Gateway (Python / Flask)]
             │ (Modbus RTU over RS485)
             ▼
[Industrial PLC Controller (Omron / Mitsubishi)]
             │
     ┌───────┼───────┐
     ▼       ▼       ▼
[Motor Drive] [Sensors & Encoders] [Safety Interlocks / Estop]
\`\`\``,
      engineeringDecisions: "• **Decoupled Architecture**: Strictly separated high-level business logic (Flask API on Raspberry Pi) from low-level motion & safety logic (PLC ladder program). The PLC handles hard real-time safety limits autonomously regardless of network status.\n• **Checksummed Modbus Packets**: Implemented strict CRC verification and timeout heartbeats to prevent erratic cart movement in case of serial packet loss.",
      challenges: "• Industrial electrical noise inducing transient faults on RS485 communication lines.\n• Coordinating multi-axis movement while preventing mechanical binding on linear rails.",
      solution: "Implemented optically isolated RS485 transceivers, shielded twisted-pair cabling, and low-pass digital filters in PLC ladder logic. Integrated ramped S-curve acceleration profiles to eliminate mechanical jerking.",
      automationDetails: "• **User Request**: Operator inputs binder ID into terminal.\n• **Coordinate Mapping**: Backend translates binder ID to shelf coordinate (X, Y, Z).\n• **Dispatch**: Command sent via Modbus to PLC registers.\n• **Motion Execution**: Motor drives cabinet to open appropriate aisle; indicator lights guide operator; physical safety bumpers halt motion instantly on obstacle contact.",
      performance: "• Document retrieval time dropped from 10+ minutes to under 45 seconds.\n• Zero electrical faults or safety trip failures during field trials.\n• Positional repeatability within ±1.5 mm across full rail travel.",
      outcome: "Successfully deployed and demonstrated physical document automation, demonstrating reliable hardware-software co-design and industrial communication mastery.",
      lessonsLearned: "In robotics, software reliability is only as good as the electrical grounding and mechanical safety interlocks underneath it.",
      category: "PLC",
      role: "Automation & Backend Engineer (Freelance)",
      year: 2024,
      status: "published" as const,
      featured: true,
      displayOrder: 3,
      coverImageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: null,
      publishedAt: new Date("2024-09-20T08:00:00Z"),
      techSlugs: ["python", "flask", "raspberry-pi", "plc", "modbus", "electrical-wiring", "postgresql"],
    },
    {
      title: "Industrial IoT & Machine Telemetry Pipeline",
      slug: "industrial-iot-machine-telemetry-pipeline",
      excerpt: "End-to-end IoT monitoring pipeline streaming real-time machine telemetry from ESP32 microcontrollers and Modbus PLC networks to desktop and web dashboards.",
      overview: "An industrial telemetry acquisition system at PT Samjin Indonesia designed to capture operational metrics, cycle counts, power status, and error states directly from factory machines, replacing manual paper logs with automated real-time dashboards.",
      problem: "Production output, downtime logs, and machine cycle counts were previously recorded manually on physical clipboards. Data was compiled at shift ends, making it impossible to detect micro-stoppages or bottleneck trends in real time.",
      goals: "1. Collect continuous operational telemetry from legacy and modern assembly machines.\n2. Stream metrics with sub-second latency to supervisory stations.\n3. Provide historical trend analysis to assist maintenance and production planning.",
      responsibilities: "• Designed custom ESP32 hardware data acquisition nodes with RS485 transceivers.\n• Programmed Modbus master polling firmware in C/C++.\n• Developed backend time-series data aggregation service and real-time visualization interface.\n• Configured automated alert thresholds for abnormal cycle times and machine halts.",
      architecture: `\`\`\`
[Assembly Machines / PLCs]
             │ (Modbus RS485)
             ▼
[ESP32 Edge Microcontrollers]
             │ (MQTT / Wi-Fi & Ethernet)
             ▼
[Central Telemetry Server]
  ├─ Real-Time WebSocket Broadcaster
  ├─ Time-Series Aggregator (PostgreSQL)
  └─ Anomaly Rule Engine
             │
     ┌───────┴───────┐
     ▼               ▼
[Supervisor Web Dashboard] [Desktop Floor Display]
\`\`\``,
      engineeringDecisions: "• **Delta Transmission Protocol**: Edge microcontrollers transmit immediately on state changes and heartbeat summaries every 5 seconds, reducing network congestion across dozens of nodes.\n• **Ring Buffer Flash Storage on ESP32**: Built local SPIFFS buffering so data is preserved locally during network dropouts and automatically backfilled upon reconnection.",
      challenges: "• Electrically noisy environment near high-frequency induction heaters and motor drives.\n• High density of Wi-Fi interference inside metal factory structure.",
      solution: "Added hardware optocouplers and hardware watchdog timers on ESP32 boards. Implemented Ethernet PHY interfaces for critical nodes and retry backoff on MQTT connections.",
      automationDetails: "• **Sensor Ingestion**: ESP32 continuously polls PLC Modbus holding registers.\n• **Event Detection**: When a machine status changes (Running -> Idle -> Error), payload is published to MQTT broker.\n• **Alerting**: If idle state exceeds 3 minutes without operator code, notifications are triggered to line leaders.",
      performance: "• 99.8% data collection uptime across continuous shifts.\n• Unplanned downtime detection improved by 25% due to immediate supervisor alerts.\n• Completely eliminated manual paper-based machine cycle recording.",
      outcome: "Delivered actionable OEE (Overall Equipment Effectiveness) visibility, empowering management to optimize cycle bottlenecks and schedule preventive maintenance effectively.",
      lessonsLearned: "Edge microcontrollers in manufacturing must be treated with the same fault-tolerant considerations as enterprise servers, including local buffering and hardware watchdogs.",
      category: "IOT",
      role: "Automation & Software Engineer",
      year: 2025,
      status: "published" as const,
      featured: true,
      displayOrder: 4,
      coverImageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: null,
      publishedAt: new Date("2025-01-10T08:00:00Z"),
      techSlugs: ["esp32", "modbus", "python", "postgresql", "nextjs", "typescript", "electrical-wiring"],
    },
    {
      title: "Factory Digitalization Suite: Inspection, Output & Overtime Systems",
      slug: "factory-digitalization-suite",
      excerpt: "Full-stack software suite eliminating paper workflows for incoming goods inspection, production tracking, and overtime management across manufacturing departments.",
      overview: "A custom internal web and desktop software suite built from scratch at PT Samjin Indonesia to eliminate paper procurement costs, improve data integrity, and provide instantaneous operational analytics across quality, production, and HR workflows.",
      problem: "Incoming raw materials inspection, hourly line output tallies, and overtime approvals were managed through hundreds of physical paper slips daily. Records were prone to loss, data entry errors, and slow retrieval during audits.",
      goals: "1. Replace 3 major paper workflows with unified digital web & desktop tools.\n2. Support barcode scanning for instant material verification.\n3. Automate daily and monthly reporting for plant management.",
      responsibilities: "• Requirements gathering with Quality Control, Production, and Administration departments.\n• Database design and full-stack web application development.\n• Integration of USB and wireless 2D barcode scanners for quick data entry.\n• Role-based access control and digital signature verification.",
      architecture: `\`\`\`
[Floor Terminals / Barcode Scanners]
             │
             ▼
[Next.js / React Frontend Application]
  ├─ Fast Data Entry Forms with Barcode Listener
  ├─ QC Tolerance Validation Engine
  └─ Live Production Dashboard
             │ (REST / Server Actions)
             ▼
[PostgreSQL Database]
  ├─ Audit Logs & Timestamped Edits
  └─ Automated PDF / Excel Report Generator
\`\`\``,
      engineeringDecisions: "• **Server-Side Validation**: Enforced strict validation on all numeric tolerances and part batch numbers to prevent operator typo mistakes.\n• **Offline Cache for Floor Terminals**: Implemented optimistic UI updates and local caching to ensure zero typing lag during high-frequency barcode scanning.",
      challenges: "• Training non-technical operators to transition from paper to digital interfaces without slowing down line takt times.\n• Handling fluctuating network connectivity on mobile inspection carts.",
      solution: "Designed an ultra-clean, high-contrast, keyboard-first UI where operators can scan and submit without touching the mouse. Built PWA capabilities for tablets used on inspection carts.",
      automationDetails: "• **Material Scan**: Operator scans supplier QR code; system auto-fills part specs and acceptable tolerance limits.\n• **Instant Calculation**: Input measurements are instantly evaluated against upper/lower control limits.\n• **Auto Reporting**: End-of-shift summaries are automatically compiled and delivered to management dashboards.",
      performance: "• 100% paperless operation across 3 core departments.\n• Reduced paper procurement and printing costs significantly.\n• Report generation time reduced from 2 hours at shift end to instant one-click export.",
      outcome: "Successfully unified factory data pipelines, eliminated physical record loss, and earned top recognition in the company's annual innovation awards.",
      lessonsLearned: "Internal tools succeed or fail based on how well they fit into the physical ergonomics and daily habits of floor operators.",
      category: "WEB",
      role: "Automation & Software Engineer",
      year: 2024,
      status: "published" as const,
      featured: true,
      displayOrder: 5,
      coverImageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: null,
      publishedAt: new Date("2024-11-20T08:00:00Z"),
      techSlugs: ["nextjs", "typescript", "postgresql", "python", "tailwindcss", "docker"],
    },
    {
      title: "IoT Tomato Plant Disease Monitoring & Early Detection",
      slug: "iot-plant-disease-monitoring-detection",
      excerpt: "Edge IoT environmental telemetry station and deep learning mobile application for real-time microclimate sensing and automated crop disease diagnosis.",
      overview: "Bachelor's engineering thesis project at Politeknik Manufaktur Bandung (graduated Cum Laude). The system combines an IoT environmental monitoring station with a mobile deep learning computer vision model to diagnose plant diseases before visible crop failure occurs.",
      problem: "Tomato crops in agricultural greenhouses are vulnerable to rapid fungal and bacterial disease outbreaks (e.g., early blight, late blight, leaf mold) caused by subtle microclimate fluctuations that farmers cannot easily detect early.",
      goals: "1. Monitor microclimate metrics (ambient temperature, humidity, soil moisture, light intensity) in real time.\n2. Classify tomato leaf diseases using mobile on-device computer vision.\n3. Correlate environmental risk thresholds with disease probability to provide predictive warnings.",
      responsibilities: "• Designed PCB, sensor interface circuits, and solar power management for the ESP32 IoT node.\n• Trained convolutional neural network (CNN) model and converted to TensorFlow Lite for mobile edge inference.\n• Built native Android application for data visualization, camera leaf diagnosis, and push notifications.",
      architecture: `\`\`\`
[Greenhouse Sensor Array] (DHT22, Soil Moisture, LDR)
             │
             ▼
[ESP32 Edge Microcontroller]
             │ (Wi-Fi / HTTP / MQTT)
             ▼
[Cloud Backend & Database]
             │
             ▼
[Android Mobile Application]
  ├─ Real-Time Sensor Telemetry
  ├─ On-Device TFLite Leaf Disease Classifier
  └─ Microclimate Risk Warning System
\`\`\``,
      engineeringDecisions: "• **On-Device TFLite Inference**: Performed disease image classification directly on the smartphone using TensorFlow Lite to allow farmers to scan plants even with weak or zero greenhouse internet connectivity.\n• **Low-Power Deep Sleep Firmware**: Programmed ESP32 with adaptive sleep cycles, enabling continuous operation on small solar panels.",
      challenges: "• Classifying disease symptoms at early stages when visual lesion spots are small.\n• Ensuring long battery lifespan for outdoor remote sensor nodes.",
      solution: "Employed transfer learning on MobileNetV2 with extensive data augmentation. Implemented deep sleep mode with sensor warm-up cycles to minimize energy draw.",
      automationDetails: "• **Autonomous Sensing**: Node wakes every 15 minutes, samples 4 sensors, transmits JSON payload, and enters 15μA deep sleep.\n• **Predictive Alarm**: Backend calculates VPD (Vapor Pressure Deficit) and alerts farmer when conditions are optimal for fungal spore germination.",
      performance: "• 92.8% classification accuracy across 5 major tomato leaf conditions.\n• IoT node battery autonomy exceeding 30 days without direct sunlight.\n• B.Eng thesis defense awarded 3.62/4.00 (Cum Laude).",
      outcome: "Demonstrated the practical convergence of embedded electronics, IoT connectivity, and applied machine learning in precision agriculture.",
      lessonsLearned: "Edge AI and low-power firmware design require rigorous optimization of memory footprints and compute cycles.",
      category: "IOT",
      role: "Lead Engineer (Thesis)",
      year: 2024,
      status: "published" as const,
      featured: false,
      displayOrder: 6,
      coverImageUrl: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: "https://github.com/asepirfans",
      publishedAt: new Date("2024-08-01T08:00:00Z"),
      techSlugs: ["esp32", "computer-vision", "python", "electrical-wiring"],
    },
    {
      title: "Cloud Microservices & Scalable REST API Architecture",
      slug: "cloud-microservices-scalable-rest-api",
      excerpt: "High-performance microservices backend developed for Bangkit Academy capstone (Google, Tokopedia, Gojek & Traveloka), containerized with CI/CD on Google Cloud Run.",
      overview: "A scalable backend platform built during the Bangkit Academy Cloud Computing Cohort. The architecture features decoupled RESTful microservices, containerized deployments, and automated CI/CD pipelines capable of handling high-concurrency requests.",
      problem: "Mobile application needed to process high-throughput user requests, image uploads, and real-time transaction queries with minimal server cold starts and predictable sub-200ms latency.",
      goals: "1. Architect scalable microservices with FastAPI and Node.js.\n2. Containerize services with Docker and deploy to Google Cloud Run serverless containers.\n3. Automate deployment via GitHub Actions CI/CD with automated testing.",
      responsibilities: "• REST API design, authentication endpoints, and database connection pooling.\n• Docker multi-stage build optimization for minimal container image sizes.\n• Google Cloud Platform infrastructure setup (Cloud Run, Cloud SQL, Cloud Storage).\n• Implementation of GitHub Actions CI/CD workflows.",
      architecture: `\`\`\`
[Client / Mobile App]
             │ (HTTPS / JWT Auth)
             ▼
[Cloud Load Balancer / API Gateway]
             │
     ┌───────┴───────┐
     ▼               ▼
[Auth & Data Service] [ML Processing Service]
(Node.js / Express)   (Python / FastAPI)
(Google Cloud Run)    (Google Cloud Run)
             │               │
     ┌───────┴───────┐       │
     ▼               ▼       ▼
[Cloud SQL Postgres] [Cloud Storage Buckets]
\`\`\``,
      engineeringDecisions: "• **Stateless Serverless Microservices on Cloud Run**: Allowed automatic scaling from 0 to 100+ instances during traffic spikes with minimal baseline cost.\n• **Multi-Stage Docker Builds**: Reduced container image sizes from 1.2 GB to under 150 MB, accelerating cold boot times by over 65%.",
      challenges: "• Managing database connection pooling spikes with serverless autoscaling.\n• Keeping container startup times minimal.",
      solution: "Configured pgBouncer connection pooling and structured application startup routines with lazy module loading.",
      automationDetails: "• **CI/CD Pipeline**: Git push to `main` branch triggers linting, test suite execution, Docker container build, and deployment to Google Cloud Run within 3 minutes.",
      performance: "• Handled simulated 5,000 requests/min with <180ms p95 response time.\n• 100% automated deployment without downtime.",
      outcome: "Graduated with **Distinction (Top Graduate)** and awarded **Top 50 Capstone Project** out of thousands of nationwide participants.",
      lessonsLearned: "Cloud-native architectures require deliberate connection management and container size optimization to succeed under serverless autoscaling.",
      category: "WEB",
      role: "Cloud & Backend Engineer",
      year: 2023,
      status: "published" as const,
      featured: false,
      displayOrder: 7,
      coverImageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      liveUrl: null,
      repositoryUrl: "https://github.com/asepirfans",
      publishedAt: new Date("2023-07-15T08:00:00Z"),
      techSlugs: ["python", "fastapi", "nodejs", "gcp-cloud-run", "docker", "github-actions", "postgresql"],
    },
  ];

  for (const p of projectData) {
    const { techSlugs, ...projectFields } = p;
    const [insertedProject] = await db.insert(projects).values(projectFields).returning();
    console.log(`Inserted project: ${insertedProject.title} [Category: ${insertedProject.category}]`);

    // Insert Tech associations
    if (techSlugs && techSlugs.length > 0) {
      const techMappings = techSlugs
        .map((slug) => {
          const techId = techMap.get(slug);
          if (!techId) return null;
          return {
            projectId: insertedProject.id,
            technologyId: techId,
          };
        })
        .filter(Boolean) as { projectId: string; technologyId: string }[];

      if (techMappings.length > 0) {
        await db.insert(projectTechnologies).values(techMappings);
      }
    }

    // Insert cover image into project_media
    if (insertedProject.coverImageUrl) {
      await db.insert(projectMedia).values({
        projectId: insertedProject.id,
        mediaType: "image",
        url: insertedProject.coverImageUrl,
        altText: `${insertedProject.title} Cover`,
        caption: "Main project visual / system overview",
        displayOrder: 0,
      });
    }
  }

  console.log("Database re-seeded successfully with 4 categories (IOT, PLC, WEB, AI)!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error seeding database:", err);
  process.exit(1);
});
