
        document.addEventListener('DOMContentLoaded', function() {
            // Initialize signature canvas
            const clientCanvas = document.getElementById('clientSignature');
            const clientCtx = clientCanvas.getContext('2d');
            let isDrawing = false;
            let clientSigned = false;
            // Set current date
            const currentDate = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            document.getElementById('clientDate').value = currentDate;
            // Signature canvas setup
            function setupCanvas(canvas, ctx) {
                const rect = canvas.getBoundingClientRect();
                canvas.width = rect.width * 2;
                canvas.height = rect.height * 2;
                ctx.scale(2, 2);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = '#2C3E50';
                ctx.lineWidth = 2;
            }
            setupCanvas(clientCanvas, clientCtx);
            // Drawing functions
            function startDrawing(e, ctx, canvas) {
                isDrawing = true;
                const rect = canvas.getBoundingClientRect();
                const x = (e.clientX || e.touches[0].clientX) - rect.left;
                const y = (e.clientY || e.touches[0].clientY) - rect.top;
                ctx.beginPath();
                ctx.moveTo(x, y);
            }
            function draw(e, ctx, canvas) {
                if (!isDrawing) return;
                const rect = canvas.getBoundingClientRect();
                const x = (e.clientX || e.touches[0].clientX) - rect.left;
                const y = (e.clientY || e.touches[0].clientY) - rect.top;
                ctx.lineTo(x, y);
                ctx.stroke();
            }
            function stopDrawing(canvas) {
                if (isDrawing) {
                    isDrawing = false;
                    canvas.classList.add('signed');
                    clientSigned = true;
                    document.getElementById('clientSignatureStatus').classList.add('hidden');
                    checkSignatureCompletion();
                }
            }
            // Client signature events
            clientCanvas.addEventListener('mousedown', (e) => startDrawing(e, clientCtx, clientCanvas));
            clientCanvas.addEventListener('mousemove', (e) => draw(e, clientCtx, clientCanvas));
            clientCanvas.addEventListener('mouseup', () => stopDrawing(clientCanvas));
            clientCanvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                startDrawing(e, clientCtx, clientCanvas);
            });
            clientCanvas.addEventListener('touchmove', (e) => {
                e.preventDefault();
                draw(e, clientCtx, clientCanvas);
            });
            clientCanvas.addEventListener('touchend', () => stopDrawing(clientCanvas));
            // Clear signature function
            document.getElementById('clearClientSignature').addEventListener('click', () => {
                clientCtx.clearRect(0, 0, clientCanvas.width, clientCanvas.height);
                clientCanvas.classList.remove('signed');
                clientSigned = false;
                checkSignatureCompletion();
            });
            // Check if signature is complete
            function checkSignatureCompletion() {
                const finalizeBtn = document.getElementById('finalizeAgreementBtn');
                if (clientSigned) {
                    finalizeBtn.disabled = false;
                    finalizeBtn.classList.remove('bg-primary-300', 'cursor-not-allowed');
                    finalizeBtn.classList.add('bg-success', 'hover:bg-success-600');
                } else {
                    finalizeBtn.disabled = true;
                    finalizeBtn.classList.add('bg-primary-300', 'cursor-not-allowed');
                    finalizeBtn.classList.remove('bg-success', 'hover:bg-success-600');
                }
            }
            // Smooth scrolling for navigation links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
            // Action button handlers
            document.getElementById('downloadBtn').addEventListener('click', () => {
                alert('In a full application, this would generate and download a PDF of the agreement.');
            });
            document.getElementById('saveProgressBtn').addEventListener('click', () => {
                localStorage.setItem('agreementProgress', JSON.stringify({
                    clientSigned: clientSigned,
                    timestamp: new Date().toISOString()
                }));
                // Show temporary success message
                const btn = document.getElementById('saveProgressBtn');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check mr-2"></i>Saved!';
                btn.classList.add('bg-success');
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.remove('bg-success');
                }, 2000);
            });
            document.getElementById('finalizeAgreementBtn').addEventListener('click', () => {
                if (clientSigned) {
                    document.getElementById('successModal').classList.remove('hidden');
                } else {
                    document.getElementById('clientSignatureStatus').classList.remove('hidden');
                }
            });
            document.getElementById('closeModalBtn').addEventListener('click', () => {
                document.getElementById('successModal').classList.add('hidden');
            });
            // Load saved progress
            const savedProgress = localStorage.getItem('agreementProgress');
            if (savedProgress) {
                const progress = JSON.parse(savedProgress);
                if (progress.clientSigned) {
                    clientSigned = true;
                    clientCanvas.classList.add('signed');
                    document.getElementById('clientSignatureStatus').classList.add('hidden');
                    checkSignatureCompletion();
                }
            }
            // Keyboard shortcuts
            document.addEventListener('keydown', function(e) {
                if (e.ctrlKey || e.metaKey) {
                    if (e.key === 's') {
                        e.preventDefault();
                        document.getElementById('saveProgressBtn').click();
                    }
                }
            });
        });
    