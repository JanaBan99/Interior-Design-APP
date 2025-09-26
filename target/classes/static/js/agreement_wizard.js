
        // Form validation and interaction
        document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('clientInfoForm');
            const saveDraftBtn = document.getElementById('saveDraftBtn');
            const nextStepBtn = document.getElementById('nextStepBtn');
            const successToast = document.getElementById('successToast');

            // Real-time validation
            const inputs = form.querySelectorAll('input[required], select[required]');
            inputs.forEach(input => {
                input.addEventListener('blur', validateField);
                input.addEventListener('input', clearError);
            });

            function validateField(e) {
                const field = e.target;
                const errorElement = document.getElementById(field.id + 'Error');
                
                if (!field.value.trim()) {
                    if (errorElement) {
                        errorElement.classList.remove('hidden');
                    }
                    field.classList.add('border-error');
                } else if (field.type === 'email' && !isValidEmail(field.value)) {
                    if (errorElement) {
                        errorElement.textContent = 'Please enter a valid email address';
                        errorElement.classList.remove('hidden');
                    }
                    field.classList.add('border-error');
                } else {
                    if (errorElement) {
                        errorElement.classList.add('hidden');
                    }
                    field.classList.remove('border-error');
                }
            }

            function clearError(e) {
                const field = e.target;
                const errorElement = document.getElementById(field.id + 'Error');
                if (errorElement) {
                    errorElement.classList.add('hidden');
                }
                field.classList.remove('border-error');
            }

            function isValidEmail(email) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            }

            // Save draft functionality
            saveDraftBtn.addEventListener('click', function() {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);
                localStorage.setItem('agreementDraft', JSON.stringify(data));
                
                showToast();
            });

            function showToast() {
                successToast.classList.remove('hidden');
                setTimeout(() => {
                    successToast.classList.add('hidden');
                }, 3000);
            }

            // Form submission
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                // Validate all required fields
                let isValid = true;
                inputs.forEach(input => {
                    if (!input.value.trim()) {
                        isValid = false;
                        const errorElement = document.getElementById(input.id + 'Error');
                        if (errorElement) {
                            errorElement.classList.remove('hidden');
                        }
                        input.classList.add('border-error');
                    }
                });

                if (isValid) {
                    // Save current step data
                    const formData = new FormData(form);
                    const data = Object.fromEntries(formData);
                    localStorage.setItem('step1Data', JSON.stringify(data));
                    
                    // Navigate to next step
                    window.location.href = 'step2_project_scope.html';
                }
            });

            // Load saved draft if exists
            const savedDraft = localStorage.getItem('agreementDraft');
            if (savedDraft) {
                const data = JSON.parse(savedDraft);
                Object.keys(data).forEach(key => {
                    const field = form.querySelector(`[name="${key}"]`);
                    if (field) {
                        if (field.type === 'radio') {
                            const radioButton = form.querySelector(`[name="${key}"][value="${data[key]}"]`);
                            if (radioButton) radioButton.checked = true;
                        } else {
                            field.value = data[key];
                        }
                    }
                });
            }

            // Keyboard shortcuts
            document.addEventListener('keydown', function(e) {
                if (e.ctrlKey || e.metaKey) {
                    switch(e.key) {
                        case 's':
                            e.preventDefault();
                            saveDraftBtn.click();
                            break;
                        case 'Enter':
                            if (e.shiftKey) {
                                e.preventDefault();
                                nextStepBtn.click();
                            }
                            break;
                    }
                }
            });
        });

        // ------------------- Helper Functions -------------------

// Send one step to backend
function saveStepToServer(stepNumber, dataObj) {
  const payload = {
    stepNumber: stepNumber,
    jsonData: JSON.stringify(dataObj)
  };

  return fetch('http://localhost:8081/api/steps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(res => {
    if (!res.ok) throw new Error('Server error ' + res.status);
    return res.json();
  });
}

// Load step data from backend
async function loadStepFromServer(stepNumber) {
  const res = await fetch(`http://localhost:8081/api/steps/${stepNumber}`);
  if (!res.ok) return null;
  const step = await res.json();
  if (!step) return null;
  return JSON.parse(step.jsonData);
}

// ------------------- Usage -------------------

// Example: Save button click → save step 1
saveDraftBtn.addEventListener('click', async function () {
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  try {
    await saveStepToServer(1, data);  // step 1 = client/project info
    showToast(successToast, '✅ Draft saved to server!');
  } catch (err) {
    console.error(err);
    showToast(errorToast, '⚠️ Server error, saved locally instead.');
    localStorage.setItem('agreementDraft', JSON.stringify(data)); // fallback
  }
});

// Example: Page load → populate fields from server
document.addEventListener('DOMContentLoaded', async () => {
  const saved = await loadStepFromServer(1);
  if (saved) {
    Object.keys(saved).forEach(key => {
      const field = form.querySelector(`[name="${key}"]`);
      if (field) field.value = saved[key];
    });
  }
});

    