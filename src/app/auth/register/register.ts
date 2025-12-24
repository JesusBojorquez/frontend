import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router'; // 👈 AQUÍ

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    RouterModule // 🔥 ESTE ERA EL FALTANTE
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: [''],
      email: [''],
      password: [''],
      confirmarPassword: [''],
      familyName: ['']
    });
  }

  register() {
    const v = this.form.value;

    if (v.password !== v.confirmarPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    const data = {
      name: v.name,
      email: v.email,
      password: v.password,
      familyName: v.familyName
    };

    this.auth.register(data).subscribe({
      next: () => {
        alert('Registrado correctamente');
        this.router.navigate(['/auth/login']); // 👈 MEJOR UX
      },
      error: () => {
        alert('Error al registrar');
      }
    });
  }
}
