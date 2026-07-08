import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Definimos la interfaz idéntica a la entidad de Java
export interface Producto {
  id?: number; // El id es opcional porque al crear uno nuevo, Spring lo autogenera
  nombre: string;
  precio: number;
}

@Injectable({
  providedIn: 'root'
})

export class ProductoService {

  private apiUrl = 'http://localhost:8081/api/productos'; // URL de tu Spring Boot

  constructor(private http: HttpClient) { }

  // 1. GET - Obtener todos
  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

  // 2. GET - Obtener uno solo por ID
  buscarPorId(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  // 3. POST - Crear producto
  crear(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.apiUrl, producto);
  }

  // 4. PUT - Actualizar producto
  actualizar(id: number, producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.apiUrl}/${id}`, producto);
  }

  // 5. DELETE - Eliminar producto
  eliminar(id: number): Observable<string> {
    // Especificamos responseType text porque Spring devuelve un texto plano en el delete
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}
