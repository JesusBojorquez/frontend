import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActividadService } from '../../../services/actividad.service';
import { SummaryService } from '../../../services/dashboard/summary.service';

@Component({
  selector: 'app-actividad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './actividad.html',
  styleUrls: ['./actividad.scss']
})
export class ActividadComponent implements OnInit {

  items: any[] = [];
  filtered: any[] = [];
  loading = true;

  filter: string = 'all'; // all | ingresos | egresos

  showModal = false;

  form = {
  text: '',
  amount: 0,
  type: 'egreso',
  category: 'General'
};


  constructor(
    private actividadService: ActividadService,
    private summaryService: SummaryService
  ) {}

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem("user")!);
    const familyId = user.family.id;

    this.actividadService.getOnline(familyId).subscribe({
      next: (data: any[]) => {
        this.items = data;
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.items = this.actividadService.getOffline();
        this.applyFilter();
        this.loading = false;
      }
    });
  }

  // ----------------------------------------------------
  // 🔵 FILTRO
  // ----------------------------------------------------
  setFilter(type: string) {
    this.filter = type;
    this.applyFilter();
  }

  applyFilter() {
    if (this.filter === 'ingresos') {
      this.filtered = this.items.filter(m => m.amount > 0);
    } else if (this.filter === 'egresos') {
      this.filtered = this.items.filter(m => m.amount < 0);
    } else {
      this.filtered = [...this.items];
    }
  }

  // ----------------------------------------------------
  // 🔵 CREAR NUEVO MOVIMIENTO
  // ----------------------------------------------------
  nuevo(tipo: string) {
    this.form = {
  text: '',
  amount: 0,
  type: 'egreso',
  category: 'General'
};

    this.showModal = true;
  }

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  save() {
    const user = JSON.parse(localStorage.getItem("user")!);
    const familyId = user.family.id;

    const newItem = {
  text: this.form.text,
  amount: this.form.type === 'egreso'
    ? -Math.abs(this.form.amount)
    : Math.abs(this.form.amount),
  category: this.form.category,
  family: { id: familyId }
};


    this.actividadService.create(newItem).subscribe({
      next: (saved: any) => {
        this.items.unshift(saved);
        this.applyFilter();
        this.closeModal();

        // 🔔 Actualizar resumen general
        this.summaryService.notifyRefresh();
      }
    });
  }

  // ----------------------------------------------------
  // 🔵 BORRAR (backend + actualizar resumen)
  // ----------------------------------------------------
  delete(item: any) {
    // Eliminación visual inmediata
    this.items = this.items.filter(i => i.id !== item.id);
    this.applyFilter();

    this.actividadService.delete(item.id).subscribe({
      next: () => {
        // Actualizar resumen general
        this.summaryService.notifyRefresh();
      },
      error: () => {
        console.error('Error al eliminar en backend');
      }
    });
  }
}
