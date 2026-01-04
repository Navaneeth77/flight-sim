Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzOGE3ZTlhNy1jMDA1LTQ2ZmYtODhlZC0wNjg4M2E2Nzc2YzIiLCJpZCI6Mzc0NjE2LCJpYXQiOjE3Njc0NjI1MjJ9.uHVJVFLiBXJGmvbXXtYaN6nVAWUwZ7oueV4ZII6QkKo";

const viewer = new Cesium.Viewer("cesiumContainer", {
    terrain: Cesium.Terrain.fromWorldTerrain(),
    timeline: false,
    animation: false,
    shouldAnimate: true
});

Cesium.createOsmBuildingsAsync().then(t => viewer.scene.primitives.add(t));

const style = document.createElement("style");
style.innerHTML = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600&display=swap');
.ui-panel {
    position: absolute;
    backdrop-filter: blur(14px);
    background: linear-gradient(135deg, rgba(0,0,0,0.6), rgba(20,20,20,0.35));
    border: 1px solid rgba(255,255,255,0.15);
    box-shadow: 0 0 40px rgba(0,255,255,0.15);
    border-radius: 16px;
    color: #e8ffff;
    font-family: "Orbitron", monospace;
}
#hud {
    top: 20px;
    left: 20px;
    padding: 14px 18px;
    min-width: 220px;
}
.hud-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
}
.hud-value {
    font-weight: 600;
    color: #6ff;
}
#controls {
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    padding: 12px 20px;
    font-size: 14px;
}
#retryBtn {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: "Orbitron", monospace;
    font-size: 42px;
    padding: 28px 70px;
    border-radius: 20px;
    border: 2px solid #6ff;
    background: radial-gradient(circle at top, #0ff, #004);
    color: #001;
    cursor: pointer;
    box-shadow: 0 0 60px rgba(0,255,255,0.6);
}
#locationOverlay {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at center, rgba(0,0,0,0.85), #000);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}
#locationCard {
    width: 420px;
    padding: 30px;
    text-align: center;
}
#locationCard h1 {
    margin-bottom: 10px;
    font-size: 26px;
    color: #6ff;
}
#locationCard p {
    opacity: 0.7;
    margin-bottom: 20px;
}
#locationInput {
    width: 100%;
    padding: 14px;
    font-size: 18px;
    border-radius: 10px;
    border: none;
    outline: none;
    text-align: center;
    font-family: "Orbitron", monospace;
}
#startFlight {
    margin-top: 20px;
    padding: 14px;
    width: 100%;
    font-size: 18px;
    border-radius: 12px;
    border: 2px solid #6ff;
    background: linear-gradient(135deg, #0ff, #036);
    color: #002;
    cursor: pointer;
}
/* Mini-map styles */
#miniMapContainer {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 200px;
    height: 200px;
    border-radius: 16px;
    overflow: hidden;
    z-index: 100;
    backdrop-filter: blur(14px);
    background: linear-gradient(135deg, rgba(0,0,0,0.7), rgba(20,20,20,0.4));
    border: 1px solid rgba(255,255,255,0.15);
    box-shadow: 0 0 40px rgba(0,255,255,0.15);
}
#miniMap {
    width: 100%;
    height: 100%;
}
.mini-map-overlay {
    position: absolute;
    pointer-events: none;
    z-index: 101;
}
#miniMapCrosshair {
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 16px;
    height: 16px;
    border: 2px solid #ff0066;
    border-radius: 50%;
}
#miniMapHeading {
    top: 8px;
    left: 8px;
    font-family: "Orbitron", monospace;
    font-size: 11px;
    color: #6ff;
    background: rgba(0,0,0,0.5);
    padding: 3px 6px;
    border-radius: 4px;
}
.mini-map-label {
    position: absolute;
    bottom: -22px;
    left: 50%;
    transform: translateX(-50%);
    font-family: "Orbitron", monospace;
    font-size: 11px;
    color: #6ff;
    white-space: nowrap;
}
/* Camera Control Hint */
#cameraHint {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: "Orbitron", monospace;
    color: #6ff;
    background: rgba(0,0,0,0.7);
    padding: 10px 20px;
    border-radius: 10px;
    border: 1px solid rgba(0,255,255,0.3);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.5s;
    z-index: 1000;
    text-align: center;
}
`;
document.head.appendChild(style);

const hud = document.createElement("div");
hud.id = "hud";
hud.className = "ui-panel";
hud.innerHTML = `
<div class="hud-row"><span>Speed</span><span id="spd" class="hud-value">0</span></div>
<div class="hud-row"><span>Altitude</span><span id="alt" class="hud-value">0</span></div>
`;
document.body.appendChild(hud);

const controls = document.createElement("div");
controls.id = "controls";
controls.className = "ui-panel";
controls.innerHTML = `W/S Pitch &nbsp;|&nbsp; A/D Turn &nbsp;|&nbsp; + / - Speed`;
document.body.appendChild(controls);

const retryButton = document.createElement("button");
retryButton.id = "retryBtn";
retryButton.innerText = "RETRY";
retryButton.style.display = "none";
document.body.appendChild(retryButton);

const overlay = document.createElement("div");
overlay.id = "locationOverlay";
overlay.innerHTML = `
<div id="locationCard" class="ui-panel">
    <h1>Choose Takeoff Location</h1>
    <p>Enter any city, airport, or landmark</p>
    <input id="locationInput" placeholder="Chennai, India" />
    <button id="startFlight">Start Flight</button>
</div>
`;
document.body.appendChild(overlay);

// MINI-MAP
const miniMapContainer = document.createElement("div");
miniMapContainer.id = "miniMapContainer";
miniMapContainer.innerHTML = `
<div id="miniMap"></div>
<div id="miniMapCrosshair" class="mini-map-overlay"></div>
<div id="miniMapHeading" class="mini-map-overlay">HDG: 0°</div>
<div class="mini-map-label">MINI-MAP</div>
`;
document.body.appendChild(miniMapContainer);

// Create mini-map viewer
const miniMapViewer = new Cesium.Viewer("miniMap", {
    timeline: false,
    animation: false,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false
});

// Configure mini-map
miniMapViewer.scene.backgroundColor = Cesium.Color.TRANSPARENT;
miniMapViewer.scene.globe.baseColor = Cesium.Color.BLACK.withAlpha(0.7);
miniMapViewer.scene.globe.enableLighting = false;
miniMapViewer.scene.sun.show = false;
miniMapViewer.scene.moon.show = false;
miniMapViewer.scene.skyBox.show = false;
miniMapViewer.scene.skyAtmosphere.show = false;
miniMapViewer.scene.fog.enabled = false;

// Set fixed camera for mini-map (top-down view)
miniMapViewer.scene.screenSpaceCameraController.enableRotate = false;
miniMapViewer.scene.screenSpaceCameraController.enableTilt = false;
miniMapViewer.scene.screenSpaceCameraController.enableZoom = false;
miniMapViewer.scene.screenSpaceCameraController.enableTranslate = false;
miniMapViewer.scene.screenSpaceCameraController.enableLook = false;

// Add airplane marker to mini-map
const miniMapAirplane = miniMapViewer.entities.add({
    position: new Cesium.ConstantPositionProperty(new Cesium.Cartesian3()),
    billboard: {
        image: 'data:image/svg+xml;base64,' + btoa(`
            <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                <circle cx="10" cy="10" r="6" fill="#ff0066" opacity="0.9"/>
                <path d="M10,3 L10,17 M3,10 L17,10" stroke="white" stroke-width="1.5"/>
                <polygon points="10,3 7,6 13,6" fill="#00ffff"/>
            </svg>
        `),
        scale: 1.0,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER
    }
});

// ATMOSPHERIC EFFECTS
viewer.scene.skyAtmosphere.show = true;

try {
    const cloudLayer = viewer.imageryLayers.addImageryProvider(
        new Cesium.SingleTileImageryProvider({
            url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
            rectangle: Cesium.Rectangle.fromDegrees(-180, -90, 180, 90)
        })
    );
    cloudLayer.alpha = 0.3;
    cloudLayer.brightness = 1.1;
} catch(e) {
    console.log("Cloud layer not available in this Cesium version");
}

viewer.scene.fog.enabled = true;
viewer.scene.fog.density = 0.00005;
viewer.scene.fog.minimumBrightness = 0.1;
viewer.scene.globe.enableLighting = true;

// Add contrails behind airplane
let contrailPoints = [];
const contrailEntity = viewer.entities.add({
    polyline: {
        positions: new Cesium.CallbackProperty(() => contrailPoints, false),
        width: 2,
        material: new Cesium.PolylineGlowMaterialProperty({
            glowPower: 0.1,
            color: Cesium.Color.WHITE.withAlpha(0.4)
        })
    }
});

// Add particle effects for clouds/weather
let weatherParticles = [];

function createWeatherEffect(altitude) {
    weatherParticles.forEach(entity => viewer.entities.remove(entity));
    weatherParticles = [];

    if (altitude < 3000) {
        for (let i = 0; i < 20; i++) {
            const particle = viewer.entities.add({
                position: Cesium.Cartesian3.fromDegrees(
                    Math.random() * 10 - 5 + Cesium.Math.toDegrees(airplanePosition ? Cesium.Cartographic.fromCartesian(airplanePosition).longitude : 0),
                    Math.random() * 10 - 5 + Cesium.Math.toDegrees(airplanePosition ? Cesium.Cartographic.fromCartesian(airplanePosition).latitude : 0),
                    altitude + Math.random() * 500 - 250
                ),
                billboard: {
                    image: 'data:image/svg+xml;base64,' + btoa(`
                        <svg width="4" height="4" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="2" cy="2" r="2" fill="#aaffff" opacity="0.3"/>
                        </svg>
                    `),
                    scale: 2.0
                }
            });
            weatherParticles.push(particle);
        }
    }
}

// CAMERA HINT (SHOWS ON STARTUP)
const cameraHint = document.createElement("div");
cameraHint.id = "cameraHint";
cameraHint.innerHTML = "Camera follows the plane<br>Use W A S D keys for controls<br>";
document.body.appendChild(cameraHint);

// Show hint on startup
setTimeout(() => {
    cameraHint.style.opacity = 1;
    setTimeout(() => {
        cameraHint.style.opacity = 0;
    }, 5000);
}, 1000);

// CAMERA SYSTEM: Follows plane but you can adjust viewing angle
let cameraOffset = new Cesium.Cartesian3(-120, 0, 40); // Default: behind and above
let cameraLookAtOffset = new Cesium.Cartesian3(50, 0, 0); // Look ahead of plane
let userAdjustedCamera = false;
let lastUserInteraction = Date.now();

// Reset camera to default view when not interacting
function resetCameraToDefault() {
    if (Date.now() - lastUserInteraction > 3000 && userAdjustedCamera) {
        cameraOffset = new Cesium.Cartesian3(-120, 0, 40);
        cameraLookAtOffset = new Cesium.Cartesian3(50, 0, 0);
        userAdjustedCamera = false;
    }
}

// Track user camera interactions
viewer.scene.screenSpaceCameraController.tiltEventTypes = [];
viewer.scene.screenSpaceCameraController.rotateEventTypes = [];
viewer.scene.screenSpaceCameraController.zoomEventTypes = [];

// When user interacts with camera, adjust the viewing angle
viewer.canvas.addEventListener('mousedown', function(e) {
    if (e.button === 2) { // Right click
        userAdjustedCamera = true;
        lastUserInteraction = Date.now();
    }
});

viewer.canvas.addEventListener('wheel', function() {
    userAdjustedCamera = true;
    lastUserInteraction = Date.now();
});

let airplanePosition;
let heading = 0, pitch = 0, roll = 0;
let speed = 120;
let crashed = false;
let chosenPlace = "Chennai";

const maxSpeed = 600, minSpeed = 20;
const cruiseSpeed = 300;
const cruiseAccelRate = 20;
const turnRate = Cesium.Math.toRadians(45);
const pitchRate = Cesium.Math.toRadians(25);
const rollRate = Cesium.Math.toRadians(60);
const gravity = 9.81;
const liftFactor = 0.5;
const maxBank = Cesium.Math.toRadians(35);
const maxPitchUp = Cesium.Math.toRadians(45);
const maxPitchDown = Cesium.Math.toRadians(-30);
const autoLevelRate = Cesium.Math.toRadians(8);

const keys = {};
window.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

const airplane = viewer.entities.add({
    position: new Cesium.ConstantPositionProperty(new Cesium.Cartesian3()),
    orientation: new Cesium.ConstantProperty(Cesium.Quaternion.IDENTITY),
    model: {
        uri: "https://raw.githubusercontent.com/CesiumGS/cesium/main/Apps/SampleData/models/CesiumAir/Cesium_Air.glb",
        minimumPixelSize: 50,
        maximumScale: 5
    }
});

async function getUserLocation() {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(chosenPlace)}`);
    const d = await r.json();
    return d.length
        ? { lat: +d[0].lat, lon: +d[0].lon, alt: 1500 }
        : { lat: 13.0827, lon: 80.2707, alt: 1500 };
}

async function initFlight() {
    const loc = await getUserLocation();
    airplanePosition = Cesium.Cartesian3.fromDegrees(loc.lon, loc.lat, loc.alt);
    airplane.position = new Cesium.ConstantPositionProperty(airplanePosition);

    // Update mini-map airplane position
    miniMapAirplane.position = new Cesium.ConstantPositionProperty(airplanePosition);

    viewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(loc.lon, loc.lat, loc.alt + 1500),
        orientation: { heading: 0, pitch: Cesium.Math.toRadians(-30), roll: 0 }
    });

    // Set mini-map view
    miniMapViewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(loc.lon, loc.lat, 50000),
        orientation: {
            heading: 0,
            pitch: Cesium.Math.toRadians(-90),
            roll: 0
        }
    });

    heading = pitch = roll = 0;
    speed = 120;
    crashed = false;
    retryButton.style.display = "none";

    // Clear contrails
    contrailPoints = [];
    // Clear weather particles
    weatherParticles.forEach(entity => viewer.entities.remove(entity));
    weatherParticles = [];

    // Reset camera
    cameraOffset = new Cesium.Cartesian3(-120, 0, 40);
    cameraLookAtOffset = new Cesium.Cartesian3(50, 0, 0);
    userAdjustedCamera = false;
}

document.getElementById("startFlight").onclick = () => {
    chosenPlace = document.getElementById("locationInput").value || "Chennai";
    overlay.style.display = "none";
    initFlight();
};

retryButton.onclick = () => {
    overlay.style.display = "flex";
};

function checkCollision(pos) {
    const c = Cesium.Cartographic.fromCartesian(pos);
    const ground = viewer.scene.globe.getHeight(c) || 0;
    return c.height <= ground + 5;
}

let last = viewer.clock.currentTime.clone();
viewer.clock.onTick.addEventListener(clock => {
    if (crashed) return;
    const now = clock.currentTime;
    const dt = Cesium.JulianDate.secondsDifference(now, last);
    last = now;
    if (!airplanePosition || dt <= 0) return;

    if (keys["a"]) roll -= rollRate * dt;
    if (keys["d"]) roll += rollRate * dt;
    if (keys["w"]) pitch += pitchRate * dt;
    if (keys["s"]) pitch -= pitchRate * dt;

    roll = Cesium.Math.clamp(roll, -maxBank, maxBank);
    pitch = Cesium.Math.clamp(pitch, maxPitchDown, maxPitchUp);
    heading += Math.sin(roll) * turnRate * dt;

    if (!keys["a"] && !keys["d"]) roll -= Math.sign(roll) * autoLevelRate * dt;
    if (!keys["w"] && !keys["s"]) pitch -= Math.sign(pitch) * autoLevelRate * dt;

    speed += -pitch * 20 * dt;
    if (Math.abs(pitch) < Cesium.Math.toRadians(1)) {
        const diff = cruiseSpeed - speed;
        speed += diff * 0.5 * dt;
    }

    speed = Cesium.Math.clamp(speed, minSpeed, maxSpeed);

    const hpr = new Cesium.HeadingPitchRoll(heading, pitch, roll);
    const transform = Cesium.Transforms.headingPitchRollToFixedFrame(airplanePosition, hpr);

    let nextPos = Cesium.Matrix4.multiplyByPoint(
        transform,
        new Cesium.Cartesian3(speed * dt, 0, 0),
        new Cesium.Cartesian3()
    );

    nextPos.z += liftFactor * speed * Math.sin(pitch) * dt - gravity * dt;

    if (checkCollision(nextPos)) {
        crashed = true;
        retryButton.style.display = "block";
        return;
    }

    airplanePosition = nextPos;
    airplane.position = new Cesium.ConstantPositionProperty(airplanePosition);
    airplane.orientation = Cesium.Transforms.headingPitchRollQuaternion(airplanePosition, hpr);

    // Update mini-map airplane position
    miniMapAirplane.position = new Cesium.ConstantPositionProperty(airplanePosition);

    // Add contrail point
    contrailPoints.push(Cesium.Cartesian3.clone(airplanePosition));
    if (contrailPoints.length > 30) {
        contrailPoints.shift();
    }

    // Camera follows the plane with current offset
    const camPos = Cesium.Matrix4.multiplyByPoint(transform, cameraOffset, new Cesium.Cartesian3());
    const lookAt = Cesium.Matrix4.multiplyByPoint(transform, cameraLookAtOffset, new Cesium.Cartesian3());

    // Smooth camera movement
    const currentCameraPosition = viewer.camera.position;
    const smoothCamPos = new Cesium.Cartesian3();
    Cesium.Cartesian3.lerp(currentCameraPosition, camPos, 0.1, smoothCamPos);

    const currentCameraDirection = viewer.camera.direction;
    const targetDirection = Cesium.Cartesian3.normalize(
        Cesium.Cartesian3.subtract(lookAt, camPos, new Cesium.Cartesian3()),
        new Cesium.Cartesian3()
    );
    const smoothDirection = new Cesium.Cartesian3();
    Cesium.Cartesian3.lerp(currentCameraDirection, targetDirection, 0.1, smoothDirection);

    viewer.camera.setView({
        destination: smoothCamPos,
        orientation: {
            direction: smoothDirection,
            up: Cesium.Matrix4.getColumn(transform, 2, new Cesium.Cartesian3())
        }
    });

    // Check if we should reset to default view
    resetCameraToDefault();

    // Update mini-map camera to follow airplane
    const carto = Cesium.Cartographic.fromCartesian(airplanePosition);
    const mapHeight = Math.max(30000, speed * 150);
    miniMapViewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(
            Cesium.Math.toDegrees(carto.longitude),
            Cesium.Math.toDegrees(carto.latitude),
            mapHeight
        ),
        orientation: {
            heading: 0,
            pitch: Cesium.Math.toRadians(-90),
            roll: 0
        }
    });

    // Update weather effects based on altitude
    createWeatherEffect(carto.height);

    // Update mini-map heading display
    const headingDeg = (Cesium.Math.toDegrees(heading) + 360) % 360;
    document.getElementById("miniMapHeading").innerText = `HDG: ${headingDeg.toFixed(0)}°`;

    // Update HUD displays
    document.getElementById("spd").innerText = speed.toFixed(1) + " m/s";
    document.getElementById("alt").innerText = carto.height.toFixed(1) + " m";
});

initFlight();