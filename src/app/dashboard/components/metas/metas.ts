import { Component, OnInit } from '@angular/core';
import { MetaService, MetaPayload } from '../../../services/metas.service';
import { AuthService } from '../../../services/auth.service';
import confetti from 'canvas-confetti';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-metas',
  standalone: true,
  templateUrl: './metas.html',
  styleUrls: ['./metas.scss'],
  imports: [
    CommonModule,
    FormsModule,
    DecimalPipe
  ]
})
export class MetasComponent implements OnInit {

  orderMode: string = "none";
  goals: MetaPayload[] = [];
  familyId!: number;
  userRole!: string;
  successMsg: string | null = null;

  // Lista de iconos
  iconList: string[] = [
    "🎯", "💰", "🏡", "🚗", "🎁", "🛍️", "💳", "🍽️", "💼",
    "📚", "🍼", "🐶", "⚽", "🎮", "🎵", "📱"
  ];

  showIconMenu = false;

  toggleIconMenu() { this.showIconMenu = !this.showIconMenu; }
  selectIcon(icon: string) {
    this.newMeta.icon = icon;
    this.showIconMenu = false;
  }

  // Modal meta
  showModal = false;
  isEditing = false;
  editingId: number | null = null;

  // Modal abono
  showAbonoModal = false;
  abonoCantidad = 0;
  abonoGoal: MetaPayload | null = null;

  // Modal historial
  showHistoryModal = false;
  aportaciones: any[] = [];

  newMeta: MetaPayload = {
    title: '',
    target: 0,
    saved: 0,
    icon: '🎯',
    family: { id: 0 }
  };

  constructor(
    private metaService: MetaService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.auth.getUser();

    this.familyId = user?.family?.id ?? null;
    this.userRole = user?.role ?? 'child';

    if (!this.familyId) return;

    this.loadGoals();
  }

  canManage(): boolean {
    return this.userRole === 'admin' || this.userRole === 'parent';
  }

  loadGoals() {
  this.metaService.getMetas(this.familyId).subscribe(res => {
    this.goals = res;
    this.applyOrder(); 
  });
}


  getPercent(g: MetaPayload): number {
    if (!g.target || g.target <= 0) return 0;
    return (g.saved / g.target) * 100;
  }

  openModalCreate() {
    this.isEditing = false;
    this.editingId = null;
    this.newMeta = {
      title: '',
      target: 0,
      saved: 0,
      icon: '🎯',
      family: { id: this.familyId }
    };
    this.showModal = true;
  }

  openModalEdit(goal: MetaPayload) {
    this.isEditing = true;
    this.editingId = goal.id ?? null;
    this.newMeta = { ...goal };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveMeta() {
    if (!this.familyId) return;

    this.newMeta.family.id = this.familyId;

    const request$ = this.isEditing && this.editingId
      ? this.metaService.updateMeta(this.editingId, this.newMeta)
      : this.metaService.createMeta(this.newMeta);

    request$.subscribe({
      next: () => {
        this.closeModal();
        this.showSuccess(this.isEditing ? "Meta actualizada" : "Meta creada");
        this.loadGoals();
      }
    });
  }

  deleteMeta(goal: MetaPayload) {
    if (!goal.id) return;
    if (!confirm(`¿Eliminar la meta "${goal.title}"?`)) return;

    this.metaService.deleteMeta(goal.id).subscribe(() => {
      this.loadGoals();
    });
  }

  // ----------------------------
  //        ABONOS
  // ----------------------------
  openAbonoModal(goal: MetaPayload) {
    this.abonoGoal = goal;
    this.abonoCantidad = 0;
    this.showAbonoModal = true;
  }

  guardarAbono() {
    if (!this.abonoGoal || this.abonoCantidad <= 0) return;

    this.metaService.abonar(this.abonoGoal.id!, this.abonoCantidad).subscribe({
      next: () => {
        this.showAbonoModal = false;
        this.showSuccess("Abono agregado");
        this.loadGoals();
        
      }
    });
  }

  closeAbonoModal() {
    this.showAbonoModal = false;
  }

  // ----------------------------
  //    HISTORIAL APORTES
  // ----------------------------
  openHistory(goal: MetaPayload) {
    this.metaService.getAportaciones(goal.id!).subscribe({
      next: (res) => {
        this.aportaciones = res;
        this.showHistoryModal = true;
      },
      error: () => console.error("Error cargando historial")
    });
  }

  closeHistoryModal() {
    this.showHistoryModal = false;
  }

  showSuccess(msg: string) {
    this.successMsg = msg;
    setTimeout(() => this.successMsg = null, 2500);
  }

  applyOrder() {
  let list = [...this.goals];

  switch (this.orderMode) {
    
    case "percentDesc":
      list.sort((a, b) => this.getPercent(b) - this.getPercent(a));
      break;

    case "percentAsc":
      list.sort((a, b) => this.getPercent(a) - this.getPercent(b));
      break;

    case "faltanteAsc":
      list.sort((a, b) => (a.target - a.saved) - (b.target - b.saved));
      break;

    case "faltanteDesc":
      list.sort((a, b) => (b.target - b.saved) - (a.target - a.saved));
      break;

    case "newest":
      list.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
      break;

    case "oldest":
      list.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
      break;
  }

  this.goals = list;
}

}
