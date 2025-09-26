
        document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('timelineForm');
            const saveDraftBtn = document.getElementById('saveDraftBtn');
            const nextStepBtn = document.getElementById('nextStepBtn');
            const previousStepBtn = document.getElementById('previousStepBtn');
            const successToast = document.getElementById('successToast');
            const errorToast = document.getElementById('errorToast');
            const errorMessage = document.getElementById('errorMessage');
            const previewContent = document.getElementById('previewContent');
            const startDateInput = document.getElementById('projectStartDate');
            const durationSelect = document.getElementById('totalDuration');
            const timelineNotes = document.getElementById('timelineNotes');

            // Auto-fill start date with today's date and make read-only
            const today = new Date().toISOString().split('T')[0];
            startDateInput.value = today;
            startDateInput.readOnly = true;

            // Check form validity and enable/disable Next Step button
            function checkFormValidity() {
                const requiredFields = form.querySelectorAll('[required]');
                let isValid = true;
                requiredFields.forEach(field => {
                    if (!field.value.trim()) {
                        isValid = false;
                    }
                });
                nextStepBtn.disabled = !isValid;
                return isValid;
            }

            // Real-time preview updates
            function updatePreview() {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);

                let previewHTML = '<div class="text-left space-y-3">';

                if (data.projectStartDate) {
                    previewHTML += '<div><h4 class="font-medium text-primary text-xs mb-2">Project Timeline</h4>';
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Start:</strong> ${formatDate(data.projectStartDate)}</p>`;
                    previewHTML += '</div>';
                }

                if (data.totalDuration) {
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Duration:</strong> ${data.totalDuration.replace('-', ' ')}</p>`;
                }

                if (data.timelineNotes) {
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Notes:</strong> ${data.timelineNotes}</p>`;
                }

                previewHTML += '</div>';

                if (!data.projectStartDate && !data.totalDuration && !data.timelineNotes) {
                    previewHTML = `<div class="text-center text-text-secondary">
                        <i class="fas fa-clock text-4xl mb-3 text-primary-300"></i>
                        <p class="text-sm">Timeline will appear here as you fill out the form</p>
                    </div>`;
                }

                previewContent.innerHTML = previewHTML;
                checkFormValidity();
            }

            function formatDate(dateString) {
                const date = new Date(dateString);
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            }

            // Load saved data
            const savedStep4Data = localStorage.getItem('step4Data');
            if (savedStep4Data) {
                const data = JSON.parse(savedStep4Data);
                Object.keys(data).forEach(key => {
                    const field = form.querySelector(`[name="${key}"]`);
                    if (field && key !== 'projectStartDate') { // Skip projectStartDate to preserve auto-filled today’s date
                        field.value = data[key];
                    }
                });
                updatePreview();
            }

            // Listen for form changes
            form.addEventListener('change', updatePreview);
            form.addEventListener('input', updatePreview);

            // Navigation
            previousStepBtn.addEventListener('click', function() {
                saveFormData();
                window.location.href = 'step3_service_types.html';
            });

            // Save draft
            saveDraftBtn.addEventListener('click', function() {
                saveFormData();
                showToast(successToast, 'Draft saved successfully!');
            });

            // Form submission
            form.addEventListener('submit', function(e) {
                e.preventDefault();

                // Validate required fields
                const requiredFields = form.querySelectorAll('[required]');
                let isValid = true;

                requiredFields.forEach(field => {
                    if (!field.value.trim()) {
                        isValid = false;
                        field.classList.add('border-error');
                    } else {
                        field.classList.remove('border-error');
                    }
                });

                if (isValid) {
                    saveFormData();
                    window.location.href = 'agreement_preview_signature.html';
                } else {
                    showToast(errorToast, 'Please fill in all required fields.');
                }
            });

            // Save form data to localStorage
            function saveFormData() {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);
                localStorage.setItem('step4Data', JSON.stringify(data));
            }

            // Toast display function
            function showToast(toastElement, message) {
                if (toastElement === errorToast) {
                    errorMessage.innerHTML = message;
                }
                toastElement.classList.remove('hidden');
                setTimeout(() => {
                    toastElement.classList.add('hidden');
                }, 3000);
            }

            // Keyboard shortcuts
            document.addEventListener('keydown', function(e) {
                if (e.ctrlKey || e.metaKey) {
                    if (e.key === 's') {
                        e.preventDefault();
                        saveDraftBtn.click();
                    }
                }
            });

            // Initial preview update
            updatePreview();
        });
    