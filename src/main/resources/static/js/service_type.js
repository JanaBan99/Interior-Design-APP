 
        document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('serviceTypesForm');
            const saveDraftBtn = document.getElementById('saveDraftBtn');
            const nextStepBtn = document.getElementById('nextStepBtn');
            const previousStepBtn = document.getElementById('previousStepBtn');
            const successToast = document.getElementById('successToast');
            const errorToast = document.getElementById('errorToast');
            const errorMessage = document.getElementById('errorMessage');
            const previewContent = document.getElementById('previewContent');
            const furnitureSelectionCheckbox = document.getElementById('furnitureSelectionCheckbox');
            const selectFurnitureBtn = document.getElementById('selectFurnitureBtn');
            const planUpload = document.getElementById('planUpload');

            // Toggle "Select Furniture" button enabled state
            furnitureSelectionCheckbox.addEventListener('change', function() {
                selectFurnitureBtn.disabled = !this.checked;
                updatePreview();
                checkFormValidity();
            });

            // Handle "Select Furniture" button click
            selectFurnitureBtn.addEventListener('click', function() {
                if (!furnitureSelectionCheckbox.checked) return; // Extra safeguard
                // Save form data before navigating
                saveFormData();
                window.location.href = 'furniture_selection.html';
            });

            // Handle file upload
            planUpload.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (file) {
                    if (file.type !== 'application/pdf') {
                        showToast(errorToast, 'Please upload a PDF file.');
                        e.target.value = ''; // Reset file input
                        return;
                    }
                    if (file.size > 5 * 1024 * 1024) { // 5MB limit
                        showToast(errorToast, 'File size exceeds 5MB limit.');
                        e.target.value = ''; // Reset file input
                        return;
                    }
                    // Update preview with file name
                    updatePreview();
                }
            });

            // Check form validity and enable/disable Next Step button
            function checkFormValidity() {
                const selectedCoreServices = document.querySelectorAll('input[name="coreServices"]:checked');
                const isValid = selectedCoreServices.length > 0;
                nextStepBtn.disabled = !isValid;
                return isValid;
            }

            // Real-time preview updates
            function updatePreview() {
                const coreServices = Array.from(document.querySelectorAll('input[name="coreServices"]:checked')).map(cb => cb.value);
                const uploadedFile = planUpload.files[0];
                
                let previewHTML = '<div class="text-left space-y-3">';
                
                if (coreServices.length > 0) {
                    previewHTML += '<div><h4 class="font-medium text-primary text-xs mb-2">Core Services</h4>';
                    previewHTML += '<ul class="text-xs text-text-secondary space-y-1">';
                    coreServices.forEach(service => {
                        previewHTML += `<li>• ${service.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</li>`;
                    });
                    previewHTML += '</ul></div>';
                }

                if (uploadedFile) {
                    previewHTML += '<div><h4 class="font-medium text-primary text-xs mb-2 mt-3">Uploaded Plan</h4>';
                    previewHTML += `<p class="text-xs text-text-secondary">• ${uploadedFile.name}</p></div>`;
                }
                
                previewHTML += '</div>';
                
                if (coreServices.length === 0 && !uploadedFile) {
                    previewHTML = `<div class="text-center text-text-secondary">
                        <i class="fas fa-clipboard-list text-4xl mb-3 text-primary-300"></i>
                        <p class="text-sm">Selected services will appear here</p>
                    </div>`;
                }
                
                previewContent.innerHTML = previewHTML;
                checkFormValidity();
            }

            // Save form data to localStorage
            function saveFormData() {
                const data = {};
                data.coreServices = Array.from(document.querySelectorAll('input[name="coreServices"]:checked')).map(cb => cb.value);
                // Note: File input data cannot be saved to localStorage due to security restrictions
                localStorage.setItem('step3Data', JSON.stringify(data));
            }

            // Load saved data
            const savedStep3Data = localStorage.getItem('step3Data');
            if (savedStep3Data) {
                const data = JSON.parse(savedStep3Data);
                Object.keys(data).forEach(key => {
                    if (Array.isArray(data[key]) && key === 'coreServices') {
                        data[key].forEach(value => {
                            const checkbox = form.querySelector(`[name="coreServices"][value="${value}"]`);
                            if (checkbox) checkbox.checked = true;
                        });
                    }
                });
                // Trigger enabled state for select furniture button if applicable
                if (furnitureSelectionCheckbox.checked) {
                    selectFurnitureBtn.disabled = false;
                }
                updatePreview();
            }

            // Listen for form changes
            form.addEventListener('change', updatePreview);

            // Navigation
            previousStepBtn.addEventListener('click', function() {
                saveFormData();
                window.location.href = 'step2_project_scope.html';
            });

            // Save draft
            saveDraftBtn.addEventListener('click', function() {
                saveFormData();
                showToast(successToast, 'Draft saved successfully!');
            });

            // Form submission
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                // Validate at least one core service
                const selectedCoreServices = Array.from(document.querySelectorAll('input[name="coreServices"]:checked')).map(cb => cb.value);
                if (selectedCoreServices.length === 0) {
                    showToast(errorToast, 'Please select at least one core service.');
                    return;
                }

                // Save data and navigate
                saveFormData();
                window.location.href = 'step4_timeline_milestones.html';
            });

            // Toast display function
            function showToast(toastElement, message) {
                if (toastElement === errorToast) {
                    errorMessage.innerHTML = message;
                }
                toastElement.classList.remove('hidden');
                setTimeout(() => {
                    toastElement.classList.add('hidden');
                }, 5000);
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
        });
    