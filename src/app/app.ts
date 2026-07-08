import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService, Producto } from './services/producto'; // Mantiene tu ruta original

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule], // Importantes para usar ngFor y ngModel
  templateUrl: './app.html', // Mantiene tu archivo de vista original
  styleUrls: ['./app.css']  // Mantiene tu archivo de estilos original
})
export class App implements OnInit { // Mantiene el nombre original de tu clase
  
  listaProductos: Producto[] = [];
  
  // Objeto ligado al formulario para crear/editar
  nuevoProducto: Producto = { nombre: '', precio: 0 };

  // Bandera para saber si el formulario está en modo creación o edición
  esEdicion: boolean = false;

  constructor(private productoService: ProductoService) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  // Método para listar (GET) - Carga inicial desde MySQL
  cargarProductos(): void {
    this.productoService.listar().subscribe({
      next: (data) => this.listaProductos = data,
      error: (err) => console.error('Error al cargar productos desde MySQL', err)
    });
  }

  // Método optimizado para guardar (POST) o actualizar (PUT) de forma instantánea
  guardar(): void {
    if (!this.nuevoProducto.nombre || this.nuevoProducto.precio <= 0) return;

    if (this.esEdicion && this.nuevoProducto.id !== undefined) {
      // --- MODO EDICIÓN OPTIMIZADO (PUT) ---
      this.productoService.actualizar(this.nuevoProducto.id, this.nuevoProducto).subscribe({
        next: (productoActualizado) => {
          // 1. Buscamos el elemento editado en el arreglo local por su ID
          const indice = this.listaProductos.findIndex(p => p.id === productoActualizado.id);
          
          if (indice !== -1) {
            // 2. Reemplazamos únicamente ese producto en memoria
            this.listaProductos[indice] = productoActualizado;
            // 3. Forzamos a Angular a redibujar la tabla de inmediato rompiendo la referencia
            this.listaProductos = [...this.listaProductos];
          }
          
          console.log(`Producto "${productoActualizado.nombre}" actualizado con éxito en MySQL.`);
          this.limpiarFormulario();
          // NOTA: Ya no llamamos a 'this.cargarProductos()' para evitar la latencia del GET asíncrono
        },
        error: (err) => console.error('Error al actualizar en MySQL', err)
      });
    } else {
      // --- MODO CREACIÓN OPTIMIZADO (POST) ---
      this.productoService.crear(this.nuevoProducto).subscribe({
        next: (productoGuardado) => {
          // 1. Insertamos el nuevo producto que nos devuelve Spring Boot (ya con su ID asignado por MySQL)
          this.listaProductos.push(productoGuardado);
          // 2. Actualizamos la referencia del arreglo para una renderización instantánea
          this.listaProductos = [...this.listaProductos];
          
          console.log(`Producto "${productoGuardado.nombre}" guardado con éxito en MySQL.`);
          this.limpiarFormulario();
          // NOTA: Evitamos recargar todo el inventario de nuevo desde el servidor
        },
        error: (err) => console.error('Error al guardar en MySQL', err)
      });
    }
  }

  // Pasa los datos de la fila de la tabla hacia los inputs del formulario
  seleccionarParaEditar(producto: Producto): void {
    // Usamos el operador spread (...) para clonar el objeto y evitar que el texto
    // de la tabla mute en tiempo real mientras el usuario escribe en el input
    this.nuevoProducto = { ...producto };
    this.esEdicion = true;
  }

  // Cancela la edición activa y devuelve el formulario a su estado inicial
  cancelarEdicion(): void {
    this.limpiarFormulario();
  }

  // Método auxiliar interno para resetear el objeto del formulario y la bandera
  private limpiarFormulario(): void {
    this.nuevoProducto = { nombre: '', precio: 0 };
    this.esEdicion = false;
  }

  // Método para borrar (DELETE) optimizado
  borrar(id: number | undefined): void {
    if (id === undefined) return;
    
    if (confirm('¿Seguro que deseas eliminar este producto de MySQL?')) {
      this.productoService.eliminar(id).subscribe({
        next: (mensaje) => {
          // Filtramos el arreglo local para remover el elemento eliminado al instante
          this.listaProductos = this.listaProductos.filter(p => p.id !== id);
          console.log(mensaje);
        },
        error: (err) => console.error('Error al eliminar de MySQL', err)
      });
    }
  }
}