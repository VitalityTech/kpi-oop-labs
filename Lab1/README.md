# Лабораторна робота №1 — Варіант 6

**ФІОТ КПІ, група ІМ-54** (номер у журналі Ж = 6, В1 = 2, В2 = 3).

## Схема модульної структури проєкту Lab1

![Схема модульної структури проєкту Lab1](structure_diagram.png)

```mermaid
erDiagram
    LAB1_MAIN {
        BrowserWindow mainWindow
        function createWindow
        function runWork1
        function runWork2
        function sendOutputToMain
    }
    MAIN_WINDOW_UI {
        html index_html
        js renderer_js
        ipc update_output
    }
    MODULE1 {
        class FirstDialogModule
        method open
        function handleDialog1Callback
        html DIALOG_1_RESOURCE
        ipc dialog1_internal_action
    }
    MODULE2 {
        class SecondDialogModule
        method open
        function handleDialog2Callback
        html DIALOG_2_RESOURCE
        ipc dialog2_internal_action
    }
    MODULE3 {
        class GroupListDialogModule
        method open
        function handleDialog3Callback
        array FIOT_GROUPS
        function buildDialog3Resource
        ipc dialog3_internal_action
    }
    UTILS_DIALOG_MANAGER {
        class DialogManager
        BrowserWindow activeDialogWindow
        method createDialogWindow
        method closeActiveDialog
        method registerOneTimeChannel
    }

    LAB1_MAIN ||--|| MAIN_WINDOW_UI : "відправляє: update-output"
    LAB1_MAIN ||--|| MODULE1 : "викликає: runWork1()"
    LAB1_MAIN ||--|| MODULE2 : "викликає: runWork1() / onNext"
    LAB1_MAIN ||--|| MODULE3 : "викликає: runWork2()"
    MODULE1 ||--|| UTILS_DIALOG_MANAGER : "використовує: DialogManager"
    MODULE2 ||--|| UTILS_DIALOG_MANAGER : "використовує: DialogManager"
    MODULE3 ||--|| UTILS_DIALOG_MANAGER : "використовує: DialogManager"
```
