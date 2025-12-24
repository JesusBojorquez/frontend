import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SummaryService } from '../../../services/dashboard/summary.service';

//  Declaramos la interfaz que faltaba
interface SummaryResponse {
  totalBudget: number;
  totalSpent: number;
  totalSaved: number;
  totalDebt: number;
}

@Component({
  selector: 'app-resumen',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resumen.html',
  styleUrls: ['./resumen.scss']
})
export class ResumenComponent implements OnInit {

  totalSpent = 0;
  totalBudget = 0;
  totalSaved = 0;
  totalDebt = 0;

  constructor(private summaryService: SummaryService) {}

  getPercent(value: number, total: number): number {
    if (!total || total === 0) return 0;
    return Math.min(Math.round((value / total) * 100), 100);
  }

 ngOnInit() {
  const savedUser = localStorage.getItem("user");
  if (!savedUser) return;

  const user = JSON.parse(savedUser);
  const familyId = user.family?.id ?? 0;
  if (!familyId) return;

  //  Carga inicial
  this.loadSummary(familyId);

  // 🔁 Escuchar cambios globales
  this.summaryService.onRefresh().subscribe(() => {
    this.loadSummary(familyId);
  });
  this.summaryService.getByCategory(familyId).subscribe({
  next: (data) => this.categories = data
});

}

loadSummary(familyId: number) {
  this.summaryService.getSummary(familyId).subscribe({
    next: (sum) => {
      this.totalBudget = sum.totalBudget ?? 0;
      this.totalSpent  = sum.totalSpent ?? 0;
      this.totalSaved  = sum.totalSaved ?? 0;
      this.totalDebt   = sum.totalDebt ?? 0;
    },
    error: err => console.error("Error cargando resumen:", err)
  });
}
categories: any[] = [];

}
