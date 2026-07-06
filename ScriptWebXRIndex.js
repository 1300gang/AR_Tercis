// ========== VERSION TOUT-EN-UN AVEC MODIFICATION DE MATÉRIAU ==========
console.log("🔍 Chargement du script WebXR tout-en-un");

// ========== CLASSE ARButton INTÉGRÉE ==========
class ARButton {
    static createButton(renderer, sessionInit = {}) {
        console.log("🔘 Création du bouton AR...");
        const button = document.createElement('button');

        function showStartAR() {
            console.log("📱 Configuration du bouton AR");
            
            if (sessionInit.domOverlay === undefined) {
                var overlay = document.createElement('div');
                overlay.style.display = 'none';
                document.body.appendChild(overlay);

                var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.setAttribute('width', 38);
                svg.setAttribute('height', 38);
                svg.style.position = 'absolute';
                svg.style.right = '20px';
                svg.style.top = '20px';
                svg.addEventListener('click', function () {
                    currentSession.end();
                });
                overlay.appendChild(svg);

                var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', 'M 12,12 L 28,28 M 28,12 12,28');
                path.setAttribute('stroke', '#fff');
                path.setAttribute('stroke-width', 2);
                svg.appendChild(path);

                if (sessionInit.optionalFeatures === undefined) {
                    sessionInit.optionalFeatures = [];
                }
                sessionInit.optionalFeatures.push('dom-overlay');
                sessionInit.domOverlay = { root: overlay };
            }

            let currentSession = null;

            async function onSessionStarted(session) {
                console.log("✅ Session AR démarrée");
                session.addEventListener('end', onSessionEnded);
                renderer.xr.setReferenceSpaceType('local');
                await renderer.xr.setSession(session);
                button.textContent = 'STOP AR';
                sessionInit.domOverlay.root.style.display = '';
                currentSession = session;
            }

            function onSessionEnded() {
                console.log("🛑 Session AR terminée");
                currentSession.removeEventListener('end', onSessionEnded);
                button.textContent = 'START AR';
                sessionInit.domOverlay.root.style.display = 'none';
                currentSession = null;
            }

            // Style du bouton
            button.style.padding = '15px 30px';
            button.style.fontSize = '16px';
            button.style.color = '#fff';
            button.style.backgroundColor = '#007BFF';
            button.style.border = 'none';
            button.style.borderRadius = '25px';
            button.style.cursor = 'pointer';
            button.style.display = '';
            button.style.position = 'absolute';
            button.style.bottom = '20px';
            button.style.left = 'calc(50% - 75px)';
            button.style.width = '150px';
            button.style.opacity = '1';
            button.style.outline = 'none';
            button.style.zIndex = '999';

            button.textContent = 'COMMENCER';

            button.onmouseenter = function () {
                button.style.opacity = '1.0';
            };

            button.onmouseleave = function () {
                button.style.opacity = '0.5';
            };

            button.onclick = function () {
                if (currentSession === null) {
                    console.log("🚀 Demande de session AR immersive");
                    navigator.xr.requestSession('immersive-ar', sessionInit).then(onSessionStarted);
                } else {
                    currentSession.end();
                }
            };
        }

        function disableButton() {
            button.style.cursor = 'auto';
            button.onmouseenter = null;
            button.onmouseleave = null;
            button.onclick = null;
        }

        function showARNotSupported() {
            console.log("❌ AR non supportée");
            disableButton();
            button.textContent = 'AR NOT SUPPORTED';
        }

        if ('xr' in navigator) {
            console.log("✅ WebXR API disponible");
            button.id = 'ARButton';
            button.style.display = 'none';

            navigator.xr.isSessionSupported('immersive-ar').then(function (supported) {
                if (supported) {
                    console.log("✅ AR immersive supportée");
                    showStartAR();
                } else {
                    console.log("❌ AR immersive non supportée");
                    showARNotSupported();
                }
            }).catch(showARNotSupported);

            return button;
        } else {
            console.log("❌ WebXR API non disponible");
            const message = document.createElement('a');
            if (window.isSecureContext === false) {
                message.href = document.location.href.replace(/^http:/, 'https:');
                message.innerHTML = 'WEBXR NEEDS HTTPS';
            } else {
                message.href = 'https://immersiveweb.dev/';
                message.innerHTML = 'WEBXR NOT AVAILABLE';
            }
            message.style.left = 'calc(50% - 90px)';
            message.style.width = '180px';
            message.style.textDecoration = 'none';
            message.style.position = 'absolute';
            message.style.bottom = '20px';
            message.style.padding = '12px 6px';
            message.style.border = '1px solid #fff';
            message.style.borderRadius = '4px';
            message.style.background = 'rgba(0,0,0,0.1)';
            message.style.color = '#fff';
            message.style.font = 'normal 13px sans-serif';
            message.style.textAlign = 'center';
            message.style.opacity = '0.5';
            message.style.outline = 'none';
            message.style.zIndex = '999';
            return message;
        }
    }
}

// ========== APPLICATION PRINCIPALE ==========
let camera, scene, renderer;
let controller;
const mixers = [];
const clock = new THREE.Clock();

// Vérification de la compatibilité
function checkWebXRCompatibility() {
    console.log("🔍 Vérification de la compatibilité WebXR...");
    
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isWebXRViewer = /WebXRViewer/.test(navigator.userAgent);
    const isWebXRSupported = "xr" in navigator;
    
    console.log("📱 iOS détecté:", isIOS);
    console.log("📱 WebXR Viewer détecté:", isWebXRViewer);
    console.log("📱 WebXR supporté:", isWebXRSupported);

    if ((isIOS && !isWebXRViewer) || !isWebXRSupported) {
        console.warn("⚠️ WebXR non supporté - Affichage du message d'avertissement");
        const warning = document.getElementById("browser-warning");
        if (warning) {
            warning.style.display = "block";
        } else {
            console.error("❌ Élément 'browser-warning' non trouvé dans le DOM");
        }
    }
}

// Modèles disponibles
const availableModels = [
    "./Focil/FocilEscargot.glb",
    "./Focil/FocilEtoiledeMer.glb",
    "./Focil/FocilOrsin.glb",
    "./Focil/FocilMeduse.glb"
];

function getRandomModels() {
    const randomIndex = Math.floor(Math.random() * availableModels.length);
    return availableModels[randomIndex];
}

/**
 * Fonction pour lister tous les matériaux d'un modèle (DIAGNOSTIC)
 * @param {THREE.Object3D} modelObject L'objet racine du modèle 3D (gltf.scene).
 */
function listAllMaterials(modelObject) {
    console.log("🔍 === LISTE DES MATÉRIAUX DU MODÈLE ===");
    const materialsFound = new Set();
    
    modelObject.traverse((node) => {
        if (node.isMesh && node.material) {
            const materialsToProcess = Array.isArray(node.material)
                ? node.material
                : [node.material];

            materialsToProcess.forEach((material) => {
                const materialInfo = `Nom: "${material.name}" | Type: ${material.type} | Mesh: ${node.name}`;
                if (!materialsFound.has(materialInfo)) {
                    materialsFound.add(materialInfo);
                    console.log(`  📦 ${materialInfo}`);
                    console.log(`     - Couleur: rgb(${Math.round(material.color.r * 255)}, ${Math.round(material.color.g * 255)}, ${Math.round(material.color.b * 255)})`);
                    console.log(`     - Transparent: ${material.transparent}, Opacité: ${material.opacity}`);
                }
            });
        }
    });
    
    console.log(`🔍 === TOTAL: ${materialsFound.size} matériau(x) unique(s) ===`);
}

/**
 * Fonction pour modifier les matériaux d'un modèle chargé.
 * Cible uniquement le matériau nommé "transp bleu".
 * @param {THREE.Object3D} modelObject L'objet racine du modèle 3D (gltf.scene).
 */
function modifyModelMaterial(modelObject) {
    if (!modelObject) {
        console.warn("L'objet du modèle n'est pas disponible pour modification.");
        return;
    }

    // Le nom du matériau que vous souhaitez cibler
    const targetMaterialName = "transp blue";
    // Nouvelle couleur F8CF84 (jaune-orangé doux)
    const newColor = new THREE.Color(0xf8cf84);
    // Niveau d'opacité souhaité (0.5 pour semi-transparent)
    const newOpacity = 0.05;

    let materialFound = false;

    modelObject.traverse((node) => {
        if (node.isMesh && node.material) {
            const materialsToProcess = Array.isArray(node.material)
                ? node.material
                : [node.material];

            materialsToProcess.forEach((material) => {
                if (material.name === targetMaterialName) {
                    console.log(
                        `🎨 Matériau "${material.name}" trouvé et modifié pour le maillage: ${node.name}`
                    );

                    material.color.copy(newColor);
                    material.transparent = true;
                    material.opacity = newOpacity;
                    material.needsUpdate = true;
                   // material.blending = THREE.AdditiveBlending;
                    materialFound = true;
                }
            });
        }
    });

    if (!materialFound) {
        console.warn(`⚠️ Aucun matériau nommé "${targetMaterialName}" trouvé dans ce modèle.`);
        console.log("📋 Voici tous les matériaux disponibles:");
        listAllMaterials(modelObject);
    }
}

// Initialisation
function init() {
    console.log("🚀 Début de l'initialisation");
    
    try {
        // Vérifications préliminaires
        if (typeof THREE === 'undefined') {
            throw new Error("THREE.js n'est pas chargé! Vérifiez que le script Three.js est bien inclus dans votre HTML.");
        }
        console.log("✅ THREE.js version:", THREE.REVISION);
        
        if (typeof THREE.GLTFLoader === 'undefined') {
            throw new Error("GLTFLoader n'est pas chargé! Vérifiez que le script GLTFLoader est bien inclus dans votre HTML.");
        }
        console.log("✅ GLTFLoader disponible");
        
        // Création du container
        const container = document.createElement("div");
        document.body.appendChild(container);
        console.log("✅ Container créé");

        // Création de la scène
        scene = new THREE.Scene();
        console.log("✅ Scene créée");
        
        // Création de la caméra
        camera = new THREE.PerspectiveCamera(
            70,
            window.innerWidth / window.innerHeight,
            0.01,
            40
        );
        console.log("✅ Camera créée");

        // Création du renderer
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.xr.enabled = true;
        container.appendChild(renderer.domElement);
        console.log("✅ Renderer créé et configuré");

        // Lumière ambiante
        const ambientLight = new THREE.AmbientLight(0xffffff, 2);
        scene.add(ambientLight);
        console.log("✅ Lumière ajoutée");

        // Controller
        controller = renderer.xr.getController(0);
        controller.addEventListener("select", onSelect);
        scene.add(controller);
        console.log("✅ Controller ajouté");

        // CRÉATION DU BOUTON AR
        console.log("🔘 Création du bouton AR...");
        const arButton = ARButton.createButton(renderer);
        if (arButton) {
            document.body.appendChild(arButton);
            console.log("✅ Bouton AR ajouté au DOM");
        } else {
            console.error("❌ Impossible de créer le bouton AR");
        }

        // Event listener pour le redimensionnement
        window.addEventListener("resize", onWindowResize, false);
        console.log("✅ Event listener resize ajouté");

        // Charger les créatures initiales
        loadInitialCreatures();

        // Lancer l'animation
        animate();
        console.log("✅ Animation lancée");
        
    } catch (error) {
        console.error("❌ ERREUR CRITIQUE dans init():", error.message);
        console.error("Stack trace:", error.stack);
        alert("Erreur d'initialisation: " + error.message);
    }
}

// Chargement des créatures initiales
function loadInitialCreatures() {
    console.log("🦖 Chargement de 24 créatures...");
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < 24; i++) {
        const modelUrl = getRandomModels();
        const loader = new THREE.GLTFLoader();
        
        loader.load(
            modelUrl,
            function (gltf) {
                successCount++;
                console.log(`✅ Créature ${successCount}/24 chargée`);
                
                const model = gltf.scene;

                // Positionnement aléatoire
                const radius = 1.6;
                const angle = Math.random() * Math.PI * -1;
                const height = (Math.random() - 0.3) * 4;

                model.position.set(
                    Math.cos(angle) * radius,
                    height,
                    Math.sin(angle) * radius
                );
                model.quaternion.setFromRotationMatrix(controller.matrixWorld);
                model.scale.set(0.15, 0.15, 0.15);

                scene.add(model);

                // --- Appliquer la modification de matériau ---
                modifyModelMaterial(model);

                // Animation mixer
                const mixer = new THREE.AnimationMixer(model);
                mixers.push(mixer);

                // Jouer les animations
                gltf.animations.forEach((clip) => {
                    const action = mixer.clipAction(clip);
                    action.play();
                });

                // Animation personnalisée
                animateModel(model);
            },
            undefined,
            function (error) {
                errorCount++;
                console.error(`❌ Erreur créature ${i + 1}:`, error);
            }
        );
    }
}

// Gestion du clic/touch
function onSelect() {
    console.log("👆 Clic/Touch détecté");
    const modelsToLoad = getRandomModels();

    const loader = new THREE.GLTFLoader();
    loader.load(
        modelsToLoad,
        function (gltf) {
            const model = gltf.scene;

            model.position.set(0, 0, -1).applyMatrix4(controller.matrixWorld);
            model.quaternion.setFromRotationMatrix(controller.matrixWorld);
            model.scale.set(0.15, 0.15, 0.15);

            scene.add(model);

            // --- Appliquer la modification de matériau ---
            modifyModelMaterial(model);

            const mixer = new THREE.AnimationMixer(model);
            mixers.push(mixer);

            gltf.animations.forEach((clip) => {
                const action = mixer.clipAction(clip);
                action.play();
            });

            animateModel(model);
            console.log("✅ Nouvelle créature ajoutée");
        },
        undefined,
        function (error) {
            console.error("❌ Erreur lors de l'ajout de créature:", error);
        }
    );
}

// Animations
function animateModels() {
    mixers.forEach((mixer) => mixer.update(clock.getDelta()));
}

function animate() {
    renderer.setAnimationLoop(() => {
        animateModels();
        renderer.render(scene, camera);
    });
}

function animateModel(model) {
    const speed = Math.random() / 100;
    function bounceAndRotate() {
        model.rotation.y += speed;
        model.rotation.z += speed;
        model.rotation.x += speed;
        model.position.y += Math.sin(Date.now() * 0.002) * 0.001;
        requestAnimationFrame(bounceAndRotate);
    }
    bounceAndRotate();
}

// Redimensionnement
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ========== LANCEMENT DE L'APPLICATION ==========
console.log("🎯 Lancement de l'application WebXR");

// Attendre que THREE.js soit chargé
if (typeof THREE !== 'undefined') {
    console.log("✅ THREE.js déjà chargé, initialisation immédiate");
    init();
} else {
    console.log("⏳ En attente du chargement de THREE.js...");
    window.addEventListener('load', function() {
        console.log("📄 Page complètement chargée");
        if (typeof THREE !== 'undefined') {
            init();
        } else {
            console.error("❌ THREE.js n'est toujours pas chargé après le chargement complet de la page");
            alert("Erreur: THREE.js n'est pas chargé. Vérifiez votre connexion internet et rechargez la page.");
        }
    });
}

// Vérification de compatibilité au chargement du DOM
document.addEventListener("DOMContentLoaded", function() {
    console.log("📄 DOM chargé");
    checkWebXRCompatibility();
});

// Diagnostic après 3 secondes
setTimeout(() => {
    console.log("=== DIAGNOSTIC APRÈS 3 SECONDES ===");
    console.log("THREE.js disponible:", typeof THREE !== 'undefined');
    console.log("Scene créée:", typeof scene !== 'undefined');
    console.log("Renderer créé:", typeof renderer !== 'undefined');
    console.log("Nombre d'objets dans la scène:", scene ? scene.children.length : 0);
    console.log("Nombre de mixers:", mixers.length);
    
    const buttons = document.querySelectorAll('button, #ARButton');
    console.log("Boutons trouvés:", buttons.length);
    buttons.forEach(btn => {
        console.log("- Bouton:", btn.textContent || btn.id);
    });
}, 3000);

console.log("🔚 Script chargé complètement");