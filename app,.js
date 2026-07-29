(function () {
    'use strict';
  
    function byId(id) {
      var el = document.getElementById(id);
      if (!el) {
        console.error('Atelier Noir: expected element #' + id + ' was not found in the DOM.');
      }
      return el;
    }
  
    var form = byId('card-form');
    var emptyState = byId('empty-state');
    var cardScene = byId('card-scene');
    var profileCard = byId('profile-card');
  
    var cardName = byId('card-name');
    var cardRole = byId('card-role');
    var cardSkill = byId('card-skill');
    var cardSerial = byId('card-serial');
  
    var fullNameInput = byId('full-name');
    var roleTitleInput = byId('role-title');
    var skillTagInput = byId('skill-tag');
    var formError = byId('form-error');
  
    var downloadBtn = byId('download-btn');
    var downloadLabel = byId('download-btn-label');
    var downloadStatus = byId('download-status');
  
    if (!form || !cardScene || !profileCard) {
      // Without these core elements the app cannot function; stop here
      // rather than throwing on every subsequent call.
      return;
    }
  
    /* ---------- Form submission: capture + bind data ---------- */
  
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      generateCard();
    });
  
    // Also bind a direct click on the button as a safety net, in case a
    // browser/embed context swallows the form's submit event.
    var generateBtn = byId('generate-btn');
    if (generateBtn) {
      generateBtn.addEventListener('click', function (e) {
        // If the click already produced a submit event, this is a no-op
        // second call to generateCard(), which is harmless (idempotent).
        e.preventDefault();
        generateCard();
      });
    }
  
    function generateCard() {
      var fullName = (fullNameInput && fullNameInput.value || '').trim();
      var roleTitle = (roleTitleInput && roleTitleInput.value || '').trim();
      var skillTag = (skillTagInput && skillTagInput.value || '').trim();
  
      var missing = [];
      if (!fullName) missing.push(fullNameInput);
      if (!roleTitle) missing.push(roleTitleInput);
      if (!skillTag) missing.push(skillTagInput);
  
      [fullNameInput, roleTitleInput, skillTagInput].forEach(function (input) {
        if (input) input.classList.remove('field__input--error');
      });
  
      if (missing.length) {
        missing.forEach(function (input) {
          if (input) input.classList.add('field__input--error');
        });
        if (formError) {
          formError.textContent = 'Fill in all three fields to generate the card.';
          formError.classList.add('is-visible');
        }
        if (missing[0]) missing[0].focus();
        return;
      }
  
      if (formError) {
        formError.textContent = '';
        formError.classList.remove('is-visible');
      }
  
      if (cardName) cardName.textContent = fullName;
      if (cardRole) cardRole.textContent = roleTitle;
      if (cardSkill) cardSkill.textContent = skillTag;
      if (cardSerial) cardSerial.textContent = 'No. ' + generateSerial();
  
      if (emptyState) emptyState.classList.add('is-hidden');
      cardScene.classList.remove('is-hidden');
  
      // Restart the intro animation each time a new card is generated
      profileCard.style.animation = 'none';
      void profileCard.offsetWidth; // force reflow to re-trigger animation
      profileCard.style.animation = '';
  
      cardScene.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  
    function generateSerial() {
      return String(Math.floor(100000 + Math.random() * 899999));
    }
  
    /* ---------- 3D tilt interaction on pointer move ---------- */
  
    var MAX_TILT = 12;
  
    profileCard.addEventListener('pointermove', function (e) {
      var rect = profileCard.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width;
      var y = (e.clientY - rect.top) / rect.height;
  
      var rotateY = (x - 0.5) * MAX_TILT * 2;
      var rotateX = (0.5 - y) * MAX_TILT * 2;
  
      profileCard.style.transform =
        'rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) scale(1.02)';
    });
  
    profileCard.addEventListener('pointerleave', function () {
      profileCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    });
  
    /* ---------- Download / Save as PDF ---------- */
  
    if (downloadBtn) {
      downloadBtn.addEventListener('click', function () {
        generateCardPDF();
      });
    }
  
    function generateCardPDF() {
      if (typeof html2canvas === 'undefined' || typeof window.jspdf === 'undefined') {
        if (downloadStatus) downloadStatus.textContent = 'Opening print dialog instead — save as PDF there.';
        window.print();
        return;
      }
  
      downloadBtn.disabled = true;
      if (downloadLabel) downloadLabel.textContent = 'Preparing…';
      if (downloadStatus) downloadStatus.textContent = '';
  
      var previousTransform = profileCard.style.transform;
      profileCard.style.transform = 'none';
  
      requestAnimationFrame(function () {
        html2canvas(profileCard, {
          backgroundColor: null,
          scale: 3,
          useCORS: true
        }).then(function (canvas) {
          var imgData = canvas.toDataURL('image/png');
          var jsPDF = window.jspdf.jsPDF;
  
          var pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'in',
            format: [3.9, 2.5]
          });
  
          pdf.addImage(imgData, 'PNG', 0.15, 0.1, 3.6, 2.3);
  
          var nameForFile = ((cardName && cardName.textContent) || 'member')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || 'member';
  
          pdf.save('atelier-noir-card-' + nameForFile + '.pdf');
  
          if (downloadStatus) downloadStatus.textContent = 'Card saved as PDF.';
        }).catch(function (err) {
          console.error('Atelier Noir: PDF generation failed', err);
          if (downloadStatus) downloadStatus.textContent = 'Could not generate the PDF — opening print dialog instead.';
          window.print();
        }).finally(function () {
          profileCard.style.transform = previousTransform;
          downloadBtn.disabled = false;
          if (downloadLabel) downloadLabel.textContent = 'Save / Download PDF';
        });
      });
    }
  
  })();