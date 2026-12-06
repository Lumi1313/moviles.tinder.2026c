// frontend/src/app/pages/tabs.page.ts
import { Component } from '@angular/core';
import {
  IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { heartOutline, chatbubblesOutline, personOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="discover">
          <ion-icon name="heart-outline"></ion-icon><ion-label>Discover</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="matches">
          <ion-icon name="chatbubbles-outline"></ion-icon><ion-label>Chats</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile">
          <ion-icon name="person-outline"></ion-icon><ion-label>Me</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() { addIcons({ heartOutline, chatbubblesOutline, personOutline }); }
}