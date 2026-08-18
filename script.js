/**
 * Password Generator
 * Built with HTML5, CSS3, and Vanilla JavaScript
 * Generates random passwords using simple JavaScript
 */

// Character collections
const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// DOM Elements
const passwordDisplay = document.getElementById('password-display');
const copyBtn = document.getElementById('copy-btn');
const refreshBtn = document.getElementById('refresh-btn');
const copyToast = document.getElementById('copy-toast');
const lengthSlider = document.getElementById('length-slider');
const lengthDisplay = document.getElementById('length-display');
const generateBtn = document.getElementById('generate-btn');
const validationAlert = document.getElementById('validation-alert');
const strengthText = document.getElementById('strength-text');
const strengthBars = document.getElementById('strength-bars');

// Checkbox elements
const uppercaseCheckbox = document.getElementById('include-uppercase');
const lowercaseCheckbox = document.getElementById('include-lowercase');
const numbersCheckbox = document.getElementById('include-numbers');
const symbolsCheckbox = document.getElementById('include-symbols');
const allCheckboxes = [uppercaseCheckbox, lowercaseCheckbox, numbersCheckbox, symbolsCheckbox];

// Copy timeout tracker
let copyTimeout = null;

/**
 * Returns a random character from a given string of characters using Math.random()
 */
function getRandomChar(charString) {
  const randomIndex = Math.floor(Math.random() * charString.length);
  return charString[randomIndex];
}

/**
 * Shuffles an array of characters randomly using Math.random()
 */
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
  return array;
}

/**
 * Updates the slider's filled track progress styling
 */
function updateSliderProgress() {
  const min = parseInt(lengthSlider.min, 10) || 8;
  const max = parseInt(lengthSlider.max, 10) || 32;
  const value = parseInt(lengthSlider.value, 10) || 16;
  const percentage = ((value - min) / (max - min)) * 100;
  lengthSlider.style.setProperty('--slider-progress', `${percentage}%`);
}

/**
 * Calculates password strength based on length and character diversity
 */
function calculateStrength(password, selectedCount) {
  if (!password || selectedCount === 0) {
    return { label: 'None', levelClass: '', levelNum: 0 };
  }

  const length = password.length;
  let score = 0;

  // Length score
  if (length >= 8) score += 1;
  if (length >= 12) score += 1;
  if (length >= 16) score += 1;
  if (length >= 24) score += 1;

  // Diversity score
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const diversity = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
  score += diversity;

  // Determine strength tier
  if (score >= 7 && length >= 14 && diversity >= 3) {
    return { label: 'Very Strong', levelClass: 'very-strong', levelNum: 4 };
  } else if (score >= 5 && length >= 10 && diversity >= 2) {
    return { label: 'Strong', levelClass: 'strong', levelNum: 3 };
  } else if (score >= 3 && length >= 8) {
    return { label: 'Medium', levelClass: 'medium', levelNum: 2 };
  } else {
    return { label: 'Weak', levelClass: 'weak', levelNum: 1 };
  }
}

/**
 * Updates the password strength display in the UI
 */
function updateStrengthDisplay(password, selectedCount) {
  const strength = calculateStrength(password, selectedCount);

  if (strength.levelNum === 0) {
    strengthText.textContent = 'None';
    strengthText.className = 'strength-badge';
    strengthBars.className = 'strength-bars';
  } else {
    strengthText.textContent = strength.label;
    strengthText.className = `strength-badge ${strength.levelClass}`;
    strengthBars.className = `strength-bars level-${strength.levelNum}`;
  }
}

/**
 * Generates a new random password based on the user's selected options
 */
function generatePassword() {
  try {
    const length = parseInt(lengthSlider.value, 10);

    // Build list of active character sets
    const activeSets = [];
    if (uppercaseCheckbox.checked) activeSets.push(UPPERCASE_CHARS);
    if (lowercaseCheckbox.checked) activeSets.push(LOWERCASE_CHARS);
    if (numbersCheckbox.checked) activeSets.push(NUMBER_CHARS);
    if (symbolsCheckbox.checked) activeSets.push(SYMBOL_CHARS);

    // Validation: ensure at least one character type is checked
    if (activeSets.length === 0) {
      validationAlert.textContent = 'Please select at least one character type.';
      validationAlert.hidden = false;
      passwordDisplay.value = '';
      passwordDisplay.placeholder = 'Select at least one option';
      updateStrengthDisplay('', 0);
      return;
    }

    // Hide validation alert when valid
    validationAlert.hidden = true;

    const passwordCharacters = [];

    // Ensure at least one character from each selected set is included
    for (let i = 0; i < activeSets.length; i++) {
      passwordCharacters.push(getRandomChar(activeSets[i]));
    }

    // Combine all allowed characters into one pool
    const combinedPool = activeSets.join('');

    // Fill the remaining length with random characters from the combined pool
    while (passwordCharacters.length < length) {
      passwordCharacters.push(getRandomChar(combinedPool));
    }

    // Shuffle the characters so the guaranteed ones aren't always at the start
    const finalPassword = shuffleArray(passwordCharacters).join('');

    // Display the password and update strength
    passwordDisplay.value = finalPassword;
    updateStrengthDisplay(finalPassword, activeSets.length);
  } catch (error) {
    console.error('Error generating password:', error);
    validationAlert.textContent = 'Unable to generate password.';
    validationAlert.hidden = false;
  }
}

/**
 * Copies the current password to the clipboard and shows feedback
 */
async function copyPassword() {
  const password = passwordDisplay.value;
  if (!password) return;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(password);
    } else {
      // Fallback for older browsers or restricted iframe environments
      passwordDisplay.select();
      document.execCommand('copy');
      window.getSelection()?.removeAllRanges();
    }

    // Show temporary "Password copied!" notification
    copyToast.classList.add('show');

    if (copyTimeout) {
      clearTimeout(copyTimeout);
    }

    copyTimeout = setTimeout(() => {
      copyToast.classList.remove('show');
    }, 2000);
  } catch (error) {
    console.error('Failed to copy password:', error);
  }
}

/**
 * Syncs the visual checkbox styling with their checked status
 */
function syncCheckboxStyles() {
  allCheckboxes.forEach((checkbox) => {
    const parentCard = checkbox.closest('.checkbox-card');
    if (parentCard) {
      if (checkbox.checked) {
        parentCard.classList.add('checked');
      } else {
        parentCard.classList.remove('checked');
      }
    }
  });
}

/**
 * Sets up all event listeners and generates the initial password
 */
function init() {
  // Slider input event
  lengthSlider.addEventListener('input', () => {
    lengthDisplay.textContent = lengthSlider.value;
    updateSliderProgress();
    generatePassword();
  });

  // Checkbox option changes
  allCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      syncCheckboxStyles();
      generatePassword();
    });
  });

  // Generate & Regenerate button clicks
  generateBtn.addEventListener('click', generatePassword);
  refreshBtn.addEventListener('click', generatePassword);

  // Copy button click
  copyBtn.addEventListener('click', copyPassword);

  // Clicking directly on the password display also copies it
  passwordDisplay.addEventListener('click', () => {
    if (passwordDisplay.value) {
      copyPassword();
    }
  });

  // Initial render
  updateSliderProgress();
  syncCheckboxStyles();
  generatePassword();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
