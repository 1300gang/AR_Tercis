class ARButton {

    static createButton(renderer, sessionInit = {}) {

        const button = document.createElement('button');

        function showStartAR( /*device*/ ) {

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
                session.addEventListener('end', onSessionEnded);
                renderer.xr.setReferenceSpaceType('local');
                await renderer.xr.setSession(session);
                button.textContent = 'STOP AR';
                sessionInit.domOverlay.root.style.display = '';
                currentSession = session;
            }

            function onSessionEnded( /*event*/ ) {
                currentSession.removeEventListener('end', onSessionEnded);
                button.textContent = 'START AR';
                sessionInit.domOverlay.root.style.display = 'none';
                currentSession = null;
            }

            // Appliquer le style CSS au bouton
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
            disableButton();
            button.textContent = 'AR NOT SUPPORTED';
        }

        if ('xr' in navigator) {
            button.id = 'ARButton';
            button.style.display = 'none';

            navigator.xr.isSessionSupported('immersive-ar').then(function (supported) {
                supported ? showStartAR() : showARNotSupported();
            }).catch(showARNotSupported);

            return button;
        } else {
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

export { ARButton };
