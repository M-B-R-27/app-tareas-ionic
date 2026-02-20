import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { LogoComponent } from "src/app/shared/components/logo/logo.component";
import { HeaderComponent } from "src/app/shared/components/header/header.component";
import { CustomInputComponent } from "src/app/shared/components/custom-input/custom-input.component";
import { IonicModule } from "@ionic/angular";
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.page.html',
  styleUrls: ['./auth.page.scss'],
  standalone: true,
  imports: [ 
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule,
    LogoComponent, 
    HeaderComponent, 
    CustomInputComponent, 
    IonicModule
  ]
})
export class AuthPage implements OnInit {

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    name: new FormControl('')
  });

  isLogin: boolean = true;
  isLoading: boolean = false;
  showToast: boolean = false;
  toastMessage: string = '';
  toastColor: 'success' | 'danger' | 'warning' = 'success';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.checkSession();
  }

  async checkSession() {
    const session = await this.authService.getSession();
    if (session) {
      this.router.navigate(['/tabs']);
    }
  }

  async submit() {
    if (this.form.valid) {
      this.isLoading = true;
      const email = this.form.value.email!;
      const password = this.form.value.password!;
      if (this.isLogin) {
        await this.login(email, password);
      } else {
        const name = this.form.value.name!;
        await this.register(email, password, name);
      }
      this.isLoading = false;
    } else {
      this.form.markAllAsTouched();
    }
  }

  async login(email: string, password: string) {
    const result = await this.authService.signIn(email, password);
    if (result.success) {
      const user = result.data.user;
      localStorage.setItem('user', JSON.stringify({
        uid: user.id,
        name: user.user_metadata?.['name'] || '',
        email: user.email
      }));
      this.presentToast('¡Inicio de sesión exitoso!', 'success');
      setTimeout(() => {
        this.router.navigate(['/tabs'], { replaceUrl: true });
      }, 500);
    }
  }

  async register(email: string, password: string, name: string) {
    const result = await this.authService.signUp(email, password, name);
    if (result.success) {
      this.presentToast('¡Registro exitoso! Puedes iniciar sesión', 'success');
      this.isLogin = true;
      this.form.reset();
    } else {
      this.presentToast(this.getErrorMessage(result.error), 'danger');
    }
  }

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.form.reset();
  }

  presentToast(message: string, color: 'success' | 'danger' | 'warning') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;
  }

  getErrorMessage(error: string): string {
    const errorMessages: { [key: string]: string } = {
      'Invalid login credentials': 'Credenciales incorrectas',
      'Email not confirmed': 'Por favor confirma tu correo electrónico',
      'User already registered': 'Este correo ya está registrado',
      'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
      'Invalid email': 'Correo electrónico inválido',
      'Email rate limit exceeded': 'Demasiados intentos, espera un momento'
    };
    return errorMessages[error] || error || 'Error desconocido';
  }

  goToSignUp() {
    (document.activeElement as HTMLElement)?.blur();
    this.router.navigate(['/auth/sign-up']);
  }
}