
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const message = document.getElementById('login-message');
  const button = document.getElementById('login-button');

  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    message.textContent = '';
    button.disabled = true;
    button.textContent = 'Signing in...';

    try {
      // Connexion via l'API existante de Pierre
      const data = await api.post('/auth/login', {
        email,
        password
      });

      // Enregistrement du token JWT
      setToken(data.token);

      message.textContent = 'Successfully signed in!';

      // Redirection selon le rôle de l'utilisateur
      if (data.account.role === 'admin') {
        window.location.replace('/admin');
      } else {
        window.location.replace('/account');
      }

    } catch (error) {
      message.textContent = error.message;
    } finally {
      button.disabled = false;
      button.textContent = 'Sign in';
    }
  });
});
