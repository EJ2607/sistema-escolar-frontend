import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AdministradoresService } from '../../services/administradores-service';
import { NotificationService } from '../../services/tools/notification-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-screen',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './admin-screen.html',
  styleUrl: './admin-screen.scss',
})
export class AdminScreen implements OnInit {
  //Inyectar el servicio de administradores para poder obtener la lista de administradores
  private administradoresService = inject(AdministradoresService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);
  //Inyectar el Router para navegar a la pantalla de edición
  private router = inject(Router);

  //Declarar la variable donde se guarda la lista de administradores que responde el backend
  public lista_admins: any[] = [];

  constructor() { }

  ngOnInit(): void {
    //Al iniciar la pantalla se obtiene la lista de administradores
    this.obtenerAdmins();
  }

  // Función para obtener la lista de administradores (petición GET)
  public obtenerAdmins(): void {
    this.administradoresService.obtenerListaAdmins().subscribe(
      (response) => {
        //Dentro del response viene el arreglo con los administradores
        this.lista_admins = response;
        console.log('Lista de administradores:', this.lista_admins);
      }, (error) => {
        console.error('Error al obtener la lista de administradores:', error);
        this.notificationService.error('Error al obtener la lista de administradores');
      }
    );
  }
  
  // Ir al formulario de edición del administrador
  public editarAdmin(idAdmin: number): void {
    this.router.navigate(['/registro-usuarios', 'administrador', idAdmin]);
  }

  // Eliminar (desactivar) un administrador y recargar la lista
  public eliminarAdmin(idAdmin: number): void {
    if (!confirm('¿Seguro que quieres eliminar este administrador?')) {
      return;
    }

    this.administradoresService.eliminarAdmin(idAdmin).subscribe(
      (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Administrador eliminado correctamente');
        this.obtenerAdmins();
      }, (error) => {
        console.error('Error al eliminar el administrador:', error);
        this.notificationService.error('Error al eliminar el administrador');
      }
    );
  }
}