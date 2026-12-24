import '@tasteee/zest/tokens.css'
import '@tasteee/zest/z-avatar'
import '@tasteee/zest/z-badge'
import '@tasteee/zest/z-button'
import '@tasteee/zest/z-card'
import '@tasteee/zest/z-checkbox'
import '@tasteee/zest/z-column'
import '@tasteee/zest/z-copy-field'
import '@tasteee/zest/z-dialog'
import '@tasteee/zest/z-dropzone'
import '@tasteee/zest/z-empty-state'
import '@tasteee/zest/z-field'
import '@tasteee/zest/z-heading'
import '@tasteee/zest/z-icon'
import '@tasteee/zest/z-image'
import '@tasteee/zest/z-image-cropper'
import '@tasteee/zest/z-input'
import '@tasteee/zest/z-menu'
import '@tasteee/zest/z-progress'
import '@tasteee/zest/z-row'
import '@tasteee/zest/z-skeleton'
import '@tasteee/zest/z-sortable'
import '@tasteee/zest/z-text'
import '@tasteee/zest/z-textarea'
import '@tasteee/zest/z-toaster'
import '@tasteee/zest/z-toggle-button-group'
import '@tasteee/zest/z-toggle-button-group-item'
import './app.css'

import { mount } from 'svelte'
import App from './App.svelte'
import { startPlayReports } from './data/report-plays'
import { startRouter } from './routing/router.svelte'

startRouter()
startPlayReports()

const target = document.getElementById('app')
if (!target) throw new Error('Missing element: #app')

mount(App, { target })
