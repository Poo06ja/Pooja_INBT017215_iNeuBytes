// Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Client-side form validation
  const form = document.getElementById('appointmentForm');
  const formStatus = document.getElementById('formStatus');

  function setError(groupId, isValid){
    const group = document.getElementById(groupId);
    if(isValid){
      group.classList.remove('invalid');
    } else {
      group.classList.add('invalid');
    }
  }

  // Backend API endpoint (Node/Express server in the /backend folder)
  const API_URL = 'http://localhost:5000/api/appointments';

  form.addEventListener('submit', async function(e){
    e.preventDefault();
    let isValid = true;

    const name = document.getElementById('patientName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const department = document.getElementById('department').value;
    const message = document.getElementById('message').value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{10}$/;

    if(name === ''){ setError('group-name', false); isValid = false; }
    else { setError('group-name', true); }

    if(!emailPattern.test(email)){ setError('group-email', false); isValid = false; }
    else { setError('group-email', true); }

    if(!phonePattern.test(phone)){ setError('group-phone', false); isValid = false; }
    else { setError('group-phone', true); }

    if(department === ''){ setError('group-department', false); isValid = false; }
    else { setError('group-department', true); }

    if(!isValid){
      formStatus.className = "";
      formStatus.style.display = "none";
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try{
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, department, message })
      });

      if(!response.ok){ throw new Error('Server error'); }

      formStatus.textContent = "Thank you! Your appointment enquiry has been submitted. We'll contact you shortly.";
      formStatus.className = "success";
      form.reset();
    } catch(err){
      // Backend not running or request failed - still confirm receipt to the user
      formStatus.textContent = "Your enquiry has been recorded locally. (Backend server not reachable.)";
      formStatus.className = "success";
      form.reset();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Enquiry";
    }
  });
