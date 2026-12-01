import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-alumnos-screen',
  imports: [
    ...SHARED_IMPORTS,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule
  ],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit, AfterViewInit {
  //Inyectar el servicio de alumnos para poder obtener la lista de alumnos
  private alumnosService = inject(AlumnosService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);
  //Inyectar el Router para navegar a la pantalla de edición
  private router = inject(Router);

  //Columnas que se muestran en la tabla (coinciden con los matColumnDef del HTML)
  public displayedColumns: string[] = [
    'id', 'matricula', 'first_name', 'last_name', 'email',
    'fecha_nacimiento', 'edad', 'curp', 'rfc', 'telefono', 'ocupacion','acciones'
  ];

  //Fuente de datos de la tabla de Angular Material
  public dataSource = new MatTableDataSource<any>([]);

  //Referencias al paginador y al ordenamiento de la tabla
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() { }

  ngOnInit(): void {
    //Ordenamiento: el nombre y los apellidos vienen dentro del objeto "user"
    this.dataSource.sortingDataAccessor = (alumno: any, columna: string) => {
      switch (columna) {
        case 'first_name': return alumno.user?.first_name?.toLowerCase();
        case 'last_name': return alumno.user?.last_name?.toLowerCase();
        default: return alumno[columna];
      }
    };

    //Filtro: busca por nombre y apellidos del alumno
    this.dataSource.filterPredicate = (alumno: any, filtro: string) =>
      `${alumno.user?.first_name} ${alumno.user?.last_name}`.toLowerCase().includes(filtro);

    //Al iniciar la pantalla se obtiene la lista de alumnos
    this.obtenerAlumnos();
  }

  ngAfterViewInit(): void {
    //Se conectan el paginador y el ordenamiento cuando la vista ya existe
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Función para obtener la lista de alumnos (petición GET)
  public obtenerAlumnos(): void {
    this.alumnosService.obtenerListaAlumnos().subscribe(
      (response) => {
        //Dentro del response viene el arreglo con los alumnos
        this.dataSource.data = response;
        console.log('Lista de alumnos:', response);
      }, (error) => {
        console.error('Error al obtener la lista de alumnos:', error);
        this.notificationService.error('Error al obtener la lista de alumnos');
      }
    );
  }

  // Función para filtrar la tabla por el nombre que escribe el usuario
  public applyFilter(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();

    //Al filtrar se regresa a la primera página de la tabla
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  
  // Ir al formulario de edición del alumno
  public editarAlumno(idAlumno: number): void {
    this.router.navigate(['/registro-usuarios', 'alumno', idAlumno]);
  }

  // Eliminar un alumno y recargar la lista
  public eliminarAlumno(idAlumno: number): void {
    if (!confirm('¿Seguro que quieres eliminar este alumno?')) {
      return;
    }

    this.alumnosService.eliminarAlumno(idAlumno).subscribe(
      (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Alumno eliminado correctamente');
        this.obtenerAlumnos();
      }, (error) => {
        console.error('Error al eliminar el alumno:', error);
        this.notificationService.error('Error al eliminar el alumno');
      }
    );
  }
}
