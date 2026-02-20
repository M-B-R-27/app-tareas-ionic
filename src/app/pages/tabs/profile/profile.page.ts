import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon } from '@ionic/angular/standalone';
import { SharedModule } from 'src/app/shared/shared.module';
import { AuthService } from 'src/app/services/auth.service';
import { Utils  } from 'src/app/services/utils';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { User } from 'src/app/models/user.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon, CommonModule, FormsModule, SharedModule]
})
export class ProfilePage implements OnInit {

  user = {} as User

  constructor(
    private authService: AuthService,
    private utilsSvc: Utils
  ) {
    addIcons({ logOutOutline });
  }

  ngOnInit() {}

  ionViewDidEnter() {
    this.getUser()
  }

  

  getUser(){
    return this.user = this.utilsSvc.getElementFromLocalstorage('user')
  }

 async signOut() {
  this.utilsSvc.presentAlert({
    header: 'Cerrar sesión',
    message: '¿Estás seguro de que quieres cerrar sesión?',
    mode: 'ios',
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel',
        
      },
      {
        text: 'Sí, cerrar sesión',
        handler: async () => {
          await this.utilsSvc.presentLoading({ message: 'Cerrando sesión...' });
          const result = await this.authService.signOut();
          await this.utilsSvc.dissmissLoading();
          if (result.success) {
            this.utilsSvc.routerLink('/auth');
          }
        }
      }
    ]
  });
}

}