import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-maestros-screen',
  imports: [
    ...SHARED_IMPORTS,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule
  ],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit, AfterViewInit {
  //Inyectar el servicio de maestros para poder obtener la lista de maestros
  private maestrosService = inject(MaestrosService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);
  //Inyectar el Router para navegar a la pantalla de edición
  private router = inject(Router);

  //Columnas que se muestran en la tabla (coinciden con los matColumnDef del HTML)
  public displayedColumns: string[] = [
    'id', 'id_trabajador', 'first_name', 'last_name', 'email',
    'telefono', 'rfc', 'cubiculo', 'area_investigacion', 'materias', 'acciones'
  ];

  //Fuente de datos de la tabla de Angular Material
  public dataSource = new MatTableDataSource<any>([]);

  //Referencias al paginador y al ordenamiento de la tabla
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() { }

  ngOnInit(): void {
    //Ordenamiento: el nombre y los apellidos vienen dentro del objeto "user"
    this.dataSource.sortingDataAccessor = (maestro: any, columna: string) => {
      switch (columna) {
        case 'first_name': return maestro.user?.first_name?.toLowerCase();
        case 'last_name': return maestro.user?.last_name?.toLowerCase();
        default: return maestro[columna];
      }
    };

    //Filtro: busca por nombre y apellidos del maestro
    this.dataSource.filterPredicate = (maestro: any, filtro: string) =>
      `${maestro.user?.first_name} ${maestro.user?.last_name}`.toLowerCase().includes(filtro);

    //Al iniciar la pantalla se obtiene la lista de maestros
    this.obtenerMaestros();
  }

  ngAfterViewInit(): void {
    //Se conectan el paginador y el ordenamiento cuando la vista ya existe
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Función para obtener la lista de maestros (petición GET)
  public obtenerMaestros(): void {
    this.maestrosService.obtenerListaMaestros().subscribe(
      (response) => {
        //Dentro del response viene el arreglo con los maestros
        this.dataSource.data = response;
        console.log('Lista de maestros:', response);
      }, (error) => {
        console.error('Error al obtener la lista de maestros:', error);
        this.notificationService.error('Error al obtener la lista de maestros');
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

  
  // Ir al formulario de edición del maestro
  public editarMaestro(idMaestro: number): void {
    this.router.navigate(['/registro-usuarios', 'maestro', idMaestro]);
  }

  // Eliminar un maestro y recargar la lista
  public eliminarMaestro(idMaestro: number): void {
    if (!confirm('¿Seguro que quieres eliminar este maestro?')) {
      return;
    }

    this.maestrosService.eliminarMaestro(idMaestro).subscribe(
      (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Maestro eliminado correctamente');
        this.obtenerMaestros();
      }, (error) => {
        console.error('Error al eliminar el maestro:', error);
        this.notificationService.error('Error al eliminar el maestro');
      }
    );
  }
}
