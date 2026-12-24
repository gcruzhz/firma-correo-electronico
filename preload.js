// Preload del Creador de Firma LAPI: expone window.FirmaApp mínimo.
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('FirmaApp', {
  isDesktop: true,
  platform: process.platform,
  instalar: (html, txt) => ipcRenderer.invoke('firma-instalar', html, txt),
  copiar: (html, txt) => ipcRenderer.invoke('firma-copiar', html, txt),
  descargarZip: (html, txt, instrucciones) =>
    ipcRenderer.invoke('firma-descargar-zip', html, txt, instrucciones),
  descargarPng: (rect) => ipcRenderer.invoke('firma-descargar-png', rect),
});
