import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonGrid, IonRow, IonCol, IonCard, IonButton, IonIcon } from '@ionic/angular/standalone';
import { SharedModule } from 'src/app/shared/shared.module';
import { HeaderComponent } from 'src/app/shared/components/header/header.component';
import { Task } from 'src/app/models/task.model';
import { addIcons } from 'ionicons';
import { eyeOutline, trashOutline } from 'ionicons/icons';
import { AuthService } from 'src/app/services/auth.service';
import { Utils } from 'src/app/services/utils';
import { TaskService } from 'src/app/services/task.service';
import { AddUpdateTaskComponent } from 'src/app/shared/components/add-update-task/add-update-task.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [IonContent, IonGrid, IonRow, IonCol, IonCard, CommonModule, FormsModule, SharedModule, IonButton, IonIcon, HeaderComponent]
})
export class HomePage implements OnInit {

  tasks: Task[] = [];
  loading = false;

  constructor(
    private authService: AuthService,
    private utilsSvc: Utils,
    private taskService: TaskService
  ) {
    addIcons({ eyeOutline, trashOutline });
  }

  ngOnInit() {
    this.getTasks();
  }

  async getTasks() {
    this.loading = true;
    this.tasks = await this.taskService.getTasks();
    this.loading = false;
  }

  getPercentage(task: Task) {
    return this.utilsSvc.getPercentage(task);
  }

  async addOrUpdateTask(task?: Task) {
    await this.utilsSvc.presentModal({
      component: AddUpdateTaskComponent,
      componentProps: { task },
      cssClass: 'add-update-modal'
    });
    this.getTasks();
  }

  async deleteTask(task: Task) {
    this.utilsSvc.presentAlert({
      header: '¿Eliminar tarea?',
      message: `¿Estás seguro de eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          handler: async () => {
            const result = await this.taskService.deleteTask(task.id);
            if (result.success) {
              await this.getTasks();
              this.utilsSvc.presentToast({ 
                message: 'Tarea eliminada', 
                color: 'danger',
                icon: 'trash-outline',
                position: 'middle'
              });
            }
          }
        }
      ]
    });
  }
}