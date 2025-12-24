import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DebtService } from '../../../services/dashboard/debt.service';
import { SummaryService } from '../../../services/dashboard/summary.service';

interface DebtPayment {
  id?: number;
  amount: number;
  date: string;
  note?: string;
}

interface Debt {
  id?: number;
  payer: string;
  amount: number;
  eachAmount: number;
  numMembers: number;
  icon: string;
  paid?: number;
  payments?: DebtPayment[];
  createdAt?: string;
  family?: { id: number };
}

@Component({
  selector: 'app-deudas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './deudas.html',
  styleUrls: ['./deudas.scss']
})
export class DeudasComponent implements OnInit {

  // Lista bruta desde backend
  items: Debt[] = [];
  loading = true;

  // Filtros
  filterStatus: 'all' | 'pending' | 'paid' = 'all';
  sortMode: 'none' | 'amountDesc' | 'amountAsc' = 'none';
  searchTerm: string = '';

  // Modal crear/editar deuda
  showModal = false;
  isEditMode = false;
  editingDebtId: number | null = null;

  form = {
    payer: '',
    amount: 0,
    eachAmount: 0,
    numMembers: 2,
    icon: '💰'
  };

  // Modal registro de pago
  showPaymentModal = false;
  paymentDebt: Debt | null = null;

  paymentForm = {
    amount: 0,
    date: new Date().toISOString().substring(0, 10) // YYYY-MM-DD
  };

  // Opciones de icono
  icons = ['💰', '🛒', '🚗', '🏠', '💊', '🎁', '🎮', '💼', '💳'];

  constructor(
    private debtService: DebtService,
    private summaryService: SummaryService
  ) {}

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem("user")!);
    const familyId = user.family.id;

    this.debtService.getOnline(familyId).subscribe({
      next: (data: any[]) => {
        this.items = (data || []).map(d => ({
          paid: 0,
          payments: [],
          numMembers: 1,
          icon: '💰',
          ...d
        }));
        this.loading = false;
      },
      error: () => {
        this.items = this.debtService.getOffline() as Debt[];
        this.loading = false;
      }
    });
  }

  // ------------------------------------------------------------------
  // 📊 MÉTRICAS GENERALES
  // ------------------------------------------------------------------
  getTotalDebt(): number {
    return this.items.reduce((acc, d) => acc + (d.amount || 0), 0);
  }

  getTotalPaid(): number {
    return this.items.reduce((acc, d) => acc + (d.paid || 0), 0);
  }

  getRemaining(): number {
    return this.getTotalDebt() - this.getTotalPaid();
  }

  getProgressPercent(): number {
    const total = this.getTotalDebt();
    if (!total || total <= 0) return 0;
    const paid = this.getTotalPaid();
    return Math.min(100, Math.round((paid / total) * 100));
  }

  // ------------------------------------------------------------------
  // 🔎 FILTROS / ORDEN / BÚSQUEDA
  // ------------------------------------------------------------------
  setStatusFilter(status: 'all' | 'pending' | 'paid') {
    this.filterStatus = status;
  }

  setSortMode(mode: 'none' | 'amountDesc' | 'amountAsc') {
    this.sortMode = mode;
  }

  onSearchChange(value: string) {
    this.searchTerm = value.toLowerCase();
  }

  getFilteredItems(): Debt[] {
    let list = [...this.items];

    // filtro por estado
    if (this.filterStatus === 'pending') {
      list = list.filter(d => (d.paid || 0) < (d.amount || 0));
    } else if (this.filterStatus === 'paid') {
      list = list.filter(d => (d.paid || 0) >= (d.amount || 0));
    }

    // búsqueda
    if (this.searchTerm.trim().length > 0) {
      list = list.filter(d =>
        d.payer.toLowerCase().includes(this.searchTerm) ||
        (d.icon && d.icon.toLowerCase().includes(this.searchTerm))
      );
    }

    // orden
    if (this.sortMode === 'amountDesc') {
      list = list.sort((a, b) => (b.amount || 0) - (a.amount || 0));
    } else if (this.sortMode === 'amountAsc') {
      list = list.sort((a, b) => (a.amount || 0) - (b.amount || 0));
    }

    return list;
  }

  // ------------------------------------------------------------------
  // 🧾 HISTORIAL DE PAGOS (por deuda)
  // ------------------------------------------------------------------
  getPayments(d: Debt): DebtPayment[] {
    return d.payments || [];
  }

  getDebtProgress(d: Debt): number {
    const total = d.amount || 0;
    if (!total || total <= 0) return 0;
    const paid = d.paid || 0;
    return Math.min(100, Math.round((paid / total) * 100));
  }

  isPaid(d: Debt): boolean {
    return (d.paid || 0) >= (d.amount || 0);
  }

  // ------------------------------------------------------------------
  // ➕ CREAR / EDITAR DEUDA
  // ------------------------------------------------------------------
  openCreateModal() {
    this.isEditMode = false;
    this.editingDebtId = null;
    this.form = {
      payer: '',
      amount: 0,
      eachAmount: 0,
      numMembers: 2,
      icon: '💰'
    };
    this.showModal = true;
  }

  openEditModal(d: Debt) {
    this.isEditMode = true;
    this.editingDebtId = d.id ?? null;

    this.form = {
      payer: d.payer,
      amount: d.amount,
      eachAmount: d.eachAmount,
      numMembers: d.numMembers || 1,
      icon: d.icon || '💰'
    };

    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onAmountChange() {
    if (this.form.numMembers > 0) {
      this.form.eachAmount = +(this.form.amount / this.form.numMembers).toFixed(2);
    }
  }

  onMembersChange() {
    this.onAmountChange();
  }

  save() {
    const user = JSON.parse(localStorage.getItem("user")!);
    const familyId = user.family.id;

    const payload: any = {
      payer: this.form.payer,
      amount: this.form.amount,
      eachAmount: this.form.eachAmount,
      numMembers: this.form.numMembers,
      icon: this.form.icon,
      family: { id: familyId }
    };

    if (this.isEditMode && this.editingDebtId != null) {
      // 🔵 EDITAR
      this.debtService.update(this.editingDebtId, payload).subscribe({
        next: (updated: any) => {
          this.items = this.items.map(d =>
            d.id === this.editingDebtId
              ? { ...d, ...updated }
              : d
          );
          this.summaryService.notifyRefresh();
          this.closeModal();
        }
      });
    } else {
      // 🟢 CREAR
      this.debtService.create(payload).subscribe({
        next: (saved: any) => {
          const newDebt: Debt = {
            paid: 0,
            payments: [],
            numMembers: this.form.numMembers,
            icon: this.form.icon,
            ...saved
          };
          this.items.unshift(newDebt);
          this.summaryService.notifyRefresh();
          this.closeModal();
        }
      });
    }
  }

  // ------------------------------------------------------------------
  // ❌ ELIMINAR DEUDA
  // ------------------------------------------------------------------
  delete(id: number) {
    this.items = this.items.filter(i => i.id !== id);

    this.debtService.delete(id).subscribe({
      next: () => {
        this.summaryService.notifyRefresh();
      },
      error: () => {
        console.error("Error eliminando la deuda en backend");
      }
    });
  }

  // ------------------------------------------------------------------
  // 💸 REGISTRAR PAGO
  // ------------------------------------------------------------------
  openPaymentModal(d: Debt) {
    this.paymentDebt = d;
    this.paymentForm = {
      amount: 0,
      date: new Date().toISOString().substring(0, 10)
    };
    this.showPaymentModal = true;
  }

  closePaymentModal() {
    this.showPaymentModal = false;
    this.paymentDebt = null;
  }

 savePayment() {
  if (!this.paymentDebt) return;

  const payload = {
    amount: this.paymentForm.amount,
    date: this.paymentForm.date,
    note: ''
  };

  this.debtService.addPayment(this.paymentDebt.id!, payload).subscribe({
    next: (saved: any) => {
      const d = this.items.find(x => x.id === this.paymentDebt!.id);
      if (d) {
        d.paid = (d.paid || 0) + this.paymentForm.amount;
        d.payments?.unshift(saved);
      }

      this.summaryService.notifyRefresh();
      this.closePaymentModal();
    }
  });
}



  // ------------------------------------------------------------------
  // 📤 EXPORTAR CSV (Excel friendly)
  // ------------------------------------------------------------------
  exportCSV() {
    if (!this.items.length) return;

    const rows: any[][] = [];
    rows.push([
      'Quién debe',
      'Monto total',
      'Pagado',
      'Pendiente',
      'Monto por persona',
      'Personas',
      'Icono'
    ]);

    this.items.forEach(d => {
      const paid = d.paid || 0;
      const remaining = (d.amount || 0) - paid;
      rows.push([
        d.payer,
        d.amount,
        paid,
        remaining,
        d.eachAmount,
        d.numMembers,
        d.icon
      ]);
    });

    const csv = rows
      .map(r =>
        r
          .map(field =>
            `"${(field ?? '').toString().replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deudas_familia.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
