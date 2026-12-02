import { Component, inject, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { AuthService } from '../../services/auth-service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-graficas-screen',
  imports: [BaseChartDirective],
  templateUrl: './graficas-screen.html',
  styleUrl: './graficas-screen.scss',
})
export class GraficasScreen implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  opciones: ChartOptions = { responsive: true };

  datos: ChartData<'doughnut'> = {
    labels: ['Administradores', 'Maestros', 'Alumnos'],
    datasets: [{ data: [0, 0, 0] }],
  };

  datosBarras: ChartData<'bar'> = {
    labels: ['Administradores', 'Maestros', 'Alumnos'],
    datasets: [{ label: 'Usuarios', data: [0, 0, 0] }],
  };

  ngOnInit(): void {
    const headers = new HttpHeaders({
      Authorization: 'Bearer ' + this.auth.getSessionToken(),
    });
    const url = environment.url_api;

    forkJoin({
      admins: this.http.get<any>(`${url}/lista-admins/`, { headers }),
      maestros: this.http.get<any>(`${url}/lista-maestros/`, { headers }),
      alumnos: this.http.get<any>(`${url}/lista-alumnos/`, { headers }),
    }).subscribe((r) => {
      const total = (x: any) => (Array.isArray(x) ? x.length : x?.results?.length ?? 0);
      const valores = [total(r.admins), total(r.maestros), total(r.alumnos)];
      this.datos = { ...this.datos, datasets: [{ data: valores }] };
      this.datosBarras = { ...this.datosBarras, datasets: [{ label: 'Usuarios', data: valores }] };
    });
  }
}