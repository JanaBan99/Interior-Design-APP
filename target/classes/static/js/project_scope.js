 
        document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('projectScopeForm');
            const saveDraftBtn = document.getElementById('saveDraftBtn');
            const nextStepBtn = document.getElementById('nextStepBtn');
            const previousStepBtn = document.getElementById('previousStepBtn');
            const successToast = document.getElementById('successToast');
            const errorToast = document.getElementById('errorToast');
            const errorMessage = document.getElementById('errorMessage');
            const projectTypeSelect = document.getElementById('projectType');
            const homeRooms = document.getElementById('homeRooms');
            const officeRooms = document.getElementById('officeRooms');
            const otherRoomInput = document.getElementById('otherRoomInput');
            const selectDesignStyleBtn = document.getElementById('selectDesignStyleBtn');
            const designStyleInput = document.getElementById('designStyle');

            // Navigate to design style selection page
            selectDesignStyleBtn.addEventListener('click', function() {
                window.location.href = 'select_design_style.html';
            });

            // Toggle room selection based on project type
            projectTypeSelect.addEventListener('change', function() {
                homeRooms.classList.add('hidden');
                officeRooms.classList.add('hidden');
                otherRoomInput.classList.add('hidden');
                document.querySelectorAll('input[name="rooms"]').forEach(cb => cb.checked = false);
                document.getElementById('otherRoom').value = '';

                if (this.value === 'home') {
                    homeRooms.classList.remove('hidden');
                } else if (this.value === 'office') {
                    officeRooms.classList.remove('hidden');
                } else if (this.value === 'other') {
                    otherRoomInput.classList.remove('hidden');
                }
                checkFormValidity();
            });

            // Check form validity and enable/disable Next Step button
            function checkFormValidity() {
                const requiredFields = form.querySelectorAll('[required]');
                let isValid = true;
                requiredFields.forEach(field => {
                    if (!field.value.trim()) {
                        isValid = false;
                    }
                });
                if (projectTypeSelect.value === 'home' || projectTypeSelect.value === 'office') {
                    const selectedRooms = document.querySelectorAll('input[name="rooms"]:checked');
                    if (selectedRooms.length === 0) {
                        isValid = false;
                    }
                } else if (projectTypeSelect.value === 'other' && !document.getElementById('otherRoom').value.trim()) {
                    isValid = false;
                }
                nextStepBtn.disabled = !isValid;
                return isValid;
            }

            // Real-time preview updates
            function updatePreview() {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);
                let previewHTML = '<div class="text-left space-y-2">';
                previewHTML += '<h4 class="font-medium text-primary text-sm mb-3">Project Overview</h4>';
                if (data.projectType) {
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Type:</strong> ${data.projectType.charAt(0).toUpperCase() + data.projectType.slice(1)}</p>`;
                }
                if (data.designStyle) {
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Style:</strong> ${data.designStyle}</p>`;
                }
                const selectedRooms = Array.from(document.querySelectorAll('input[name="rooms"]:checked')).map(cb => cb.value);
                if (selectedRooms.length > 0) {
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Rooms:</strong> ${selectedRooms.join(', ')}</p>`;
                }
                if (data.otherRoom) {
                    previewHTML += `<p class="text-xs text-text-secondary"><strong>Other Room(s):</strong> ${data.otherRoom}</p>`;
                }
                previewHTML += '</div>';
                previewContent.innerHTML = previewHTML;
                checkFormValidity();
            }

            // Listen for form changes
            form.addEventListener('input', updatePreview);
            form.addEventListener('change', updatePreview);

            // Load saved data
            const savedStep2Data = localStorage.getItem('step2Data');
            if (savedStep2Data) {
                const data = JSON.parse(savedStep2Data);
                Object.keys(data).forEach(key => {
                    const field = form.querySelector(`[name="${key}"]`);
                    if (field) {
                        if (field.type === 'checkbox') {
                            if (Array.isArray(data[key])) {
                                data[key].forEach(value => {
                                    const checkbox = form.querySelector(`[name="${key}"][value="${value}"]`);
                                    if (checkbox) checkbox.checked = true;
                                });
                            } else {
                                field.checked = data[key] === 'on';
                            }
                        } else {
                            field.value = data[key];
                        }
                    }
                });
                // Trigger project type change to show correct room options
                if (data.projectType) {
                    projectTypeSelect.value = data.projectType;
                    projectTypeSelect.dispatchEvent(new Event('change'));
                }
                updatePreview();
            }

            // Navigation
            previousStepBtn.addEventListener('click', function() {
                saveFormData();
                window.location.href = 'agreement_creation_wizard.html';
            });

            // Save draft
            saveDraftBtn.addEventListener('click', function() {
                saveFormData();
                showToast(successToast, 'Draft saved successfully!');
            });

            // Save form data to localStorage
            function saveFormData() {
                const formData = new FormData(form);
                const data = {};
                const checkboxGroups = ['rooms', 'requirements'];
                checkboxGroups.forEach(group => {
                    data[group] = Array.from(document.querySelectorAll(`input[name="${group}"]:checked`)).map(cb => cb.value);
                });
                for (let [key, value] of formData.entries()) {
                    if (!checkboxGroups.includes(key)) {
                        data[key] = value;
                    }
                }
                localStorage.setItem('step2Data', JSON.stringify(data));
            }

            // Form submission
            form.addEventListener('submit', function(e) {
                e.preventDefault();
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
                if (projectTypeSelect.value === 'home' || projectTypeSelect.value === 'office') {
                    const selectedRooms = document.querySelectorAll('input[name="rooms"]:checked');
                    if (selectedRooms.length === 0) {
                        isValid = false;
                        showToast(errorToast, 'Please select at least one room for the project.');
                    }
                } else if (projectTypeSelect.value === 'other' && !document.getElementById('otherRoom').value.trim()) {
                    isValid = false;
                    showToast(errorToast, 'Please specify the other room(s) for the project.');
                }
                if (isValid) {
                    saveFormData();
                    window.location.href = 'step3_service_types.html';
                }
            });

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

            // Initial form validation check
            checkFormValidity();
        });
    