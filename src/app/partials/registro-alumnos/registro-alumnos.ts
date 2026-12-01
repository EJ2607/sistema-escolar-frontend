import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { AlumnosService } from '../../services/alumnos-service';
import { DatosAlumno } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-registro-alumnos',
  imports: [
    ...SHARED_IMPORTS,
    MatDatepickerModule
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'es-MX' }
  ],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosAlumno = {} as DatosAlumno;

  private location = inject(Location);
  private alumnosService = inject(AlumnosService);

  public alumno: any = {};
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  public fechaMax: Date = new Date(new Date().getFullYear() - 18, 12, 0);
  public fechaMin: Date = new Date(1950, 0, 1);

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() { }

    ngOnInit(): void {
    this.alumno = this.alumnosService.esquemaAlumno();

    // Si la pantalla trae un id, el formulario entra en modo edición y carga los datos
    const id = (this.datos_user as any)?.id;
    if (id) {
      this.editar = true;
      this.idUser = Number(id);
      this.obtenerAlumnoPorID();
    }
  }

  // Cargar los datos del alumno en el formulario (GET /alumnos/?id=1)
  public obtenerAlumnoPorID(): void {
    this.alumnosService.obtenerAlumnoPorID(this.idUser).subscribe(
      (response) => {
        // La fecha llega como "AAAA-MM-DD"; el datepicker necesita un Date
        let fecha: any = response.fecha_nacimiento;
        if (fecha) {
          const [anio, mes, dia] = String(fecha).slice(0, 10).split('-').map(Number);
          fecha = new Date(anio, mes - 1, dia);
        }

        // El nombre, apellidos y correo vienen dentro del objeto "user"
        this.alumno = {
          ...this.alumno,
          id: response.id,
          matricula: response.matricula,
          first_name: response.user?.first_name,
          last_name: response.user?.last_name,
          email: response.user?.email,
          fecha_nacimiento: fecha,
          edad: response.edad,
          curp: response.curp,
          rfc: response.rfc,
          telefono: response.telefono,
          ocupacion: response.ocupacion
        };
        console.log('Alumno cargado:', this.alumno);
      },
      (error) => {
        console.error('Error al cargar el alumno:', error);
        alert('Error al cargar los datos del alumno');
      }
    );
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

 public registrar(){
  this.errors = {};
  this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

  if (Object.keys(this.errors).length > 0) {
    return;
  }

  this.alumnosService.registrarAlumno(this.alumno).subscribe(
    (response) => {
      alert('Alumno registrado correctamente');
      this.regresar();
    },
    (error) => {
      console.error(error);
      alert('Error al registrar el alumno');
    }
  );
}

    public actualizar(){
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // El id del alumno va dentro del JSON, el backend lo lee de ahí
    this.alumno.id = this.idUser;

    this.alumnosService.actualizarAlumno(this.alumno).subscribe(
      (response) => {
        console.log('Respuesta del backend:', response);
        alert('Alumno actualizado correctamente');
        this.regresar();
      },
      (error) => {
        console.error('Error al actualizar el alumno:', error);
        alert('Error al actualizar el alumno');
      }
    );
  }

  public onFechaChange(fecha: Date | null): void {
    if (fecha) {
      this.alumno.fecha_nacimiento = fecha;
    }
  }

  public soloLetras(event: KeyboardEvent): void {
    const charCode = event.key.charCodeAt(0);
    if (
      !(charCode >= 65 && charCode <= 90) &&
      !(charCode >= 97 && charCode <= 122) &&
      charCode !== 32
    ) {
      event.preventDefault();
    }
  }
}