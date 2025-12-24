import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetService } from '../../../services/dashboard/budget.service';
import { SummaryService } from '../../../services/dashboard/summary.service';

interface Budget {
  id?: number;
  category: string;
  limitAmount: number;
  icon: string;
  family?: { id: number };
}

@Component({
  selector: 'app-presupuestos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './presupuestos.html',
  styleUrls: ['./presupuestos.scss']
})
export class PresupuestosComponent implements OnInit {

  budgets: Budget[] = [];
  loading = true;

  // filtros sencillos
  searchTerm: string = '';

  // modal crear / editar
  showModal = false;
  isEditMode = false;
  editingId: number | null = null;

  form = {
    category: '',
    limitAmount: 0,
    icon: '🛒'
  };

  // iconos sugeridos
  icons = ['🛒', '⛽', '🏠', '💡', '📱', '🎮', '🎬', '🚗', '🍔'];

  constructor(
    private budgetService: BudgetService,
    private summaryService: SummaryService
  ) {}

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('user')!);
    const familyId = user.family.id;

    this.budgetService.getOnline(familyId).subscribe({
      next: (data) => {
        this.budgets = data || [];
        this.loading = false;
      },
      error: () => {
        this.budgets = this.budgetService.getOffline();
        this.loading = false;
      }
    });
  }

  // --------------------------------------------------
  // 📊 MÉTRICAS
  // --------------------------------------------------
  getTotalBudget(): number {
    return this.budgets.reduce((acc, b) => acc + (b.limitAmount || 0), 0);
  }

  getCategoriesCount(): number {
    return this.budgets.length;
  }

  getPercent(b: Budget): number {
    const total = this.getTotalBudget();
    if (!total || total <= 0) return 0;
    return Math.round((b.limitAmount / total) * 100);
  }

  // --------------------------------------------------
  // 🔎 BÚSQUEDA
  // --------------------------------------------------
  onSearchChange(value: string) {
    this.searchTerm = value.toLowerCase();
  }

  getFilteredBudgets(): Budget[] {
    if (!this.searchTerm.trim()) return this.budgets;

    return this.budgets.filter(b =>
      b.category.toLowerCase().includes(this.searchTerm) ||
      (b.icon && b.icon.toLowerCase().includes(this.searchTerm))
    );
  }

  // --------------------------------------------------
  // ➕ CREAR / EDITAR
  // --------------------------------------------------
  openCreateModal() {
    this.isEditMode = false;
    this.editingId = null;
    this.form = {
      category: '',
      limitAmount: 0,
      icon: '🛒'
    };
    this.showModal = true;
  }

  openEditModal(b: Budget) {
    this.isEditMode = true;
    this.editingId = b.id ?? null;
    this.form = {
      category: b.category,
      limitAmount: b.limitAmount,
      icon: b.icon || '🛒'
    };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  save() {
    const user = JSON.parse(localStorage.getItem('user')!);
    const familyId = user.family.id;

    const payload: Budget = {
      category: this.form.category,
      limitAmount: this.form.limitAmount,
      icon: this.form.icon,
      family: { id: familyId }
    };

    if (this.isEditMode && this.editingId != null) {
      // 🔵 EDITAR
      this.budgetService.update(this.editingId, payload).subscribe({
        next: (updated) => {
          this.budgets = this.budgets.map(b =>
            b.id === this.editingId ? { ...b, ...updated } : b
          );
          this.summaryService.notifyRefresh();
          this.closeModal();
        }
      });
    } else {
      // 🟢 CREAR
      this.budgetService.create(payload).subscribe({
        next: (saved) => {
          this.budgets.unshift(saved);
          this.summaryService.notifyRefresh();
          this.closeModal();
        }
      });
    }
  }

  // --------------------------------------------------
  // ❌ ELIMINAR
  // --------------------------------------------------
  delete(id?: number) {
    if (!id) return;

    // quitar visual rápido
    this.budgets = this.budgets.filter(b => b.id !== id);

    this.budgetService.delete(id).subscribe({
      next: () => {
        this.summaryService.notifyRefresh();
      },
      error: () => {
        console.error('Error eliminando presupuesto en backend');
      }
    });
  }
}
