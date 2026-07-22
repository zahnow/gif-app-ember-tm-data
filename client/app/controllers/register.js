import Controller from '@ember/controller';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { service } from '@ember/service';

export default class RegisterController extends Controller {
  @service session;
  @service router;

  @tracked username = '';
  @tracked password = '';
  @tracked confirmPassword = '';
  @tracked isLoading = false;
  @tracked errorMessage = '';

  @action
  async handleRegister(event) {
    event.preventDefault();

    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter both email and password';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: this.username,
          password: this.password,
          name: this.username,
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      // Log in with the credentials we just registered.
      await this.session.authenticate(
        'authenticator:better-auth',
        this.username,
        this.password,
      );

      this.router.transitionTo('authenticated.home');
    } catch (error) {
      this.errorMessage =
        error.message || 'Registration failed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  @action
  updateUsername(event) {
    this.username = event.target.value;
    this.errorMessage = '';
  }

  @action
  updatePassword(event) {
    this.password = event.target.value;
    this.errorMessage = '';
  }

  @action
  updateConfirmPassword(event) {
    this.confirmPassword = event.target.value;
    this.errorMessage = '';
  }
}
