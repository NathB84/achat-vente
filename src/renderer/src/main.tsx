import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './styles.css'
import { App } from './App'
import { FournisseurToasts } from './lib/toast'
import { FournisseurEquipe } from './lib/equipe'
import { Accueil } from './pages/Accueil'
import { FournisseurAlertes } from './lib/alertes'

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <HashRouter>
      <FournisseurToasts>
        <FournisseurEquipe>
          <Accueil>
            <FournisseurAlertes>
              <App />
            </FournisseurAlertes>
          </Accueil>
        </FournisseurEquipe>
      </FournisseurToasts>
    </HashRouter>
  </StrictMode>
)
