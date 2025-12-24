import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface GoalPayload {
  title: string;
  target: number;
  saved: number;
  icon: string;
  family: { id: number };
}

export interface ContributionPayload {
  amount: number;
  date: string;
  note?: string;
}

@Injectable({ providedIn: 'root' })
export class GoalService {

  private api = 'http://localhost:8090/api/goals';

  constructor(private http: HttpClient) {}

  getGoals(familyId: number) {
    return this.http.get<any[]>(`${this.api}/family/${familyId}`);
  }

  createGoal(data: GoalPayload) {
    return this.http.post(`${this.api}`, data);
  }

  updateGoal(id: number, data: GoalPayload) {
    return this.http.put(`${this.api}/${id}`, data);
  }

  deleteGoal(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }

  addContribution(goalId: number, data: ContributionPayload) {
    return this.http.post(`${this.api}/${goalId}/contributions`, data);
  }
}
