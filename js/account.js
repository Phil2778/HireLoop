
document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('account-form');
  const title = document.getElementById('account-title');
  const description = document.getElementById('account-description');
  const message = document.getElementById('account-message');
  const submitButton = document.getElementById('account-submit');
  const loginLink = document.getElementById('account-login-link');
  const passwordInput = document.getElementById('account-password');
  const passwordHelp = document.getElementById('password-help');

  if (!form) return;

  const firstNameInput = document.getElementById('first-name');
  const lastNameInput = document.getElementById('last-name');
  const emailInput = document.getElementById('account-email');
  const phoneInput = document.getElementById('phone');

  let isLoggedIn = false;

  // Affichage du formulaire d'inscription
  function showRegistration() {
    isLoggedIn = false;

    title.textContent = 'Create an account';
    description.textContent = 'Join HireLoop and create your account.';
    submitButton.textContent = 'Create account';

    passwordInput.required = true;
    passwordHelp.textContent = 'Your password must contain at least 8 characters.';

    loginLink.hidden = false;
    form.hidden = false;
  }

  // Affichage du profil d'un utilisateur connecté
  function showProfile(account) {
    isLoggedIn = true;

    title.textContent = 'My Account';
    description.textContent = 'View and update your personal information.';
    submitButton.textContent = 'Save changes';

    firstNameInput.value = account.first_name || '';
    lastNameInput.value = account.last_name || '';
    emailInput.value = account.email || '';
    phoneInput.value = account.phone || '';

    passwordInput.value = '';
    passwordInput.required = false;
    passwordHelp.textContent = 'Leave blank to keep your current password.';

    loginLink.hidden = true;
    form.hidden = false;
  }

  // Vérification de la connexion au chargement de la page
 
    async function loadAccount() {
        const token = getToken();

        if (!token) {
            showRegistration();
            return;
        }

        // Loading state: wait for the account before showing the form.
        form.hidden = true;
        description.textContent = 'Loading your account...';
        message.textContent = '';

        try {

      const account = await api.get('/auth/me');
      showProfile(account);

    } catch (error) {
      // On efface le token uniquement si le serveur le refuse.
      if (
        error.message.includes('401') ||
        error.message.includes('Invalid or expired token') ||
        error.message.includes('Unauthorized')
      ) {
        removeToken();
        showRegistration();
      } else {
        description.textContent = 'Unable to load your account. Please try again.';
        message.textContent = error.message;
      }
    }
  }

  // Création de compte ou modification du profil
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    message.textContent = '';
    submitButton.disabled = true;

    const payload = {
      first_name: firstNameInput.value.trim(),
      last_name: lastNameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim()
    };

    const password = passwordInput.value;

    if (password) {
      payload.password = password;
    }

    try {
      if (isLoggedIn) {
        // Modification du compte existant
        await api.put('/auth/me', payload);

        message.textContent = 'Your account has been updated successfully!';
        passwordInput.value = '';

      } else {
        // Création d'un nouveau compte
        const data = await api.post('/auth/register', payload);

        // L'API renvoie directement un token après l'inscription
        setToken(data.token);

        message.textContent = 'Your account has been created successfully!';

        // On affiche immédiatement le profil du nouveau compte
        showProfile(data.account);
      }

    } catch (error) {
      message.textContent = error.message;

    } finally {
      submitButton.disabled = false;
    }
  });

  await loadAccount();
});
