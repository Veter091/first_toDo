document.addEventListener('DOMContentLoaded', function() {
    const buttonAdd = document.querySelector('.add-button')
    const overlay = document.querySelector('.overlay')
    const buttonCancel = document.querySelector('.cancel')
    const buttonApply = document.querySelector('.apply')
    const form = document.querySelector('.todo-point')
    const input = document.querySelector('.menu-input')
    const span = document.querySelector('.checkmark')
    let buttonUndo = null
    let undoTime = null
    let undoInterval = null
    const selectCustom = document.querySelector('.select')
    const selectCurrent = document.querySelector('.select-current')
    const headInput = document.querySelector('.todo-head-input')
    const buttonDeleteAll = document.querySelector('.button-delete')

    
    //открытие меню с добавлением заметки по нажатию на кнопку
    buttonAdd.addEventListener('click', () => {
        overlay.classList.add('active')
        input.value = ''
        input.focus()
    })

    
    // функция, чтобы закрыть меню
   function closeMenu() {
    overlay.classList.remove('active')
    input.value = ''
   }

   overlay.addEventListener('click', function(e) {
    if (e.target === this) {
        closeMenu()
    }
   })

   //закрытие меню заметки по нажатию на кпопку Cancel
   buttonCancel.addEventListener('click', closeMenu)


   //добавление заметки при нажатии на кнопку Apply
   buttonApply.addEventListener('click', () => {
    const text = input.value.trim()

    if (!text) return

    const labelNew = document.createElement('label')
    labelNew.className = 'todo-input-checkbox'

    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'

    const span = document.createElement('span')
    span.className = 'checkmark'

    const textSpan = document.createElement('span')
    textSpan.className = 'text'
    textSpan.textContent = text

    const editImg = document.createElement('img')
    editImg.src = '/src/assets/images/Pencil.svg'
    editImg.alt = 'Pencil'
    editImg.className = 'edit'

    const deleteImg = document.createElement('img')
    deleteImg.src = '/src/assets/images/Trash.svg'
    deleteImg.alt = 'Trash'
    deleteImg.className = 'delete'


    labelNew.append(checkbox)
    labelNew.append(span)
    labelNew.append(textSpan)
    labelNew.append(editImg)
    labelNew.append(deleteImg)

    form.prepend(labelNew)

    filtredNote(form, selectCurrent)

    closeMenu()

    filtredNote(form, selectCurrent)
    
   })

   input.addEventListener('keydown', function(e) {
    if (e.key === "Enter") {
        buttonApply.click()
    }
   })

   form.addEventListener('click', function(e) {
    if (e.target.closest('.edit')) {
        e.preventDefault()
        const label = e.target.closest('.todo-input-checkbox');
        if (label) {
            editNote(label);
        }
        return;
    }

    if (e.target.closest('.delete')) {
        e.preventDefault()
        const label = e.target.closest('.todo-input-checkbox');
        if (label) {
            const deleteNode = label;
            label.remove();
            showUndoButton(deleteNode);
            filtredNote(form, selectCurrent)
        }
        return;
    }

    const label = e.target.closest('.todo-input-checkbox');
    if (label) {
        const checkbox = label.querySelector('input[type="checkbox"]');
        const span = label.querySelector('.checkmark');
        if (checkbox && span) {

            if (checkbox.checked) {
                span.classList.add('active');
                label.classList.add('active');
            } else {
                span.classList.remove('active');
                label.classList.remove('active');
            }
            filtredNote(form, selectCurrent);
        }
        return;
    }
});

   // функция для редактирования input по нажатии на картинку 
   function editNote(label) {

    if (label.classList.contains('editing')) return 


    const textSpan = label.querySelector('.text')
    const currentText = textSpan.textContent

    const inputEdit = document.createElement('input')
    inputEdit.type = 'text'
    inputEdit.className = 'edit-input'
    inputEdit.value = currentText

    label.classList.add('editing')

    textSpan.replaceWith(inputEdit)
    inputEdit.focus()
    inputEdit.select()

    function handleBlur() {
        saveEdit(label, inputEdit, textSpan)
    }

    // сохраниние по нажатию enter
    inputEdit.addEventListener('keydown', function(e) {
        if (e.key === "Enter") {
            e.preventDefault()
            inputEdit.removeEventListener('blur', handleBlur)
            saveEdit(label, inputEdit, textSpan)
        }

    })

    // сохранение при потери фокуса
    inputEdit.addEventListener('blur', handleBlur)

   }

   // функция для сохранение редактирования замеки
   function saveEdit(label, inputEdit) {

    const newText = inputEdit.value 
    const newSpan = document.createElement('span')

    newSpan.className = 'text'
    newSpan.textContent = newText

    inputEdit.replaceWith(newSpan)
    label.classList.remove('editing')
    filtredNote(form, selectCurrent)
   }

   //удаление заметки
   function deleteNote(label) {
    label.remove()
   }


   // создание кнопки undo
   function showUndoButton(deleteNode) {

    // если кнопка уже создана
    if (buttonUndo) {
        clearTimeout(undoTime)
        clearInterval(undoInterval)
        if (buttonUndo.parentNode) {
            buttonUndo.remove()
        }
        buttonUndo = null
    }

    const arrUndo = []

    
    // Проверка: массив или просто элемент (для кнопки delete all)
    if (Array.isArray(deleteNode)) {

        if (deleteNode.length === 0) {
            return 
        }

        deleteNode.forEach((elem) => {
            arrUndo.push(elem)
        })
    }
    else {
        arrUndo.push(deleteNode)
    }


    // создание самой кнопки
    buttonUndo = document.createElement('button')
    buttonUndo.className = 'button-undo'
    buttonUndo.textContent = '(5) UNDO'
    document.body.append(buttonUndo)

    let sec = 5

    // если решили оставить заметку, нажав на undo
    buttonUndo.addEventListener('click', function() {
        arrUndo.forEach((elem) => {
            form.append(elem)
        })

        this.remove()
        buttonUndo = null
        clearTimeout(undoTime)
        clearInterval(undoInterval)
        filtredNote(form, selectCurrent)
    })

    // время таймера
    const interval = setInterval(() => {
        sec--
        if (sec > 0) {
            if (buttonUndo) {
                buttonUndo.textContent = `(${sec}) UNDO`
            }
            
        }
        else {
            clearInterval(undoInterval)

            if (buttonUndo && buttonUndo.parentNode) {
                buttonUndo.remove()
                buttonUndo = null
            }
            buttonUndo = null
        }
    }, 1000)


    // удаление кнопки после 5 секунд
    undoTime = setTimeout(() => {
        clearInterval(undoInterval)
        if (buttonUndo && buttonUndo.parentNode) {
            buttonUndo.remove()
            buttonUndo = null
        }
    }, 5000)

   }




   // кастомный выпадающий список
   selectCustom.addEventListener('click', (e) => {

    const selectHeader = e.target.closest('.select-header')
    if (selectHeader) {
        selectCustom.classList.toggle('active')
        return 
    }

    const selectItem = e.target.closest('.select-item')
    if (!selectItem) return 


    selectCurrent.textContent = selectItem.textContent
    filtredNote(form, selectCurrent)
    
    selectCustom.classList.remove('active')
    
   })

   // фильтры заметок и поиск через input
   function filtredNote(form, selectCurrent) {
    const allLabels = form.querySelectorAll('.todo-input-checkbox')
    const currentValue = selectCurrent.textContent;

    let currentText = headInput.value.toLowerCase()


    allLabels.forEach((item) => {


        if (item.querySelector('.text') === null) {
            item.style.display = 'none'
            return 
        }

        const condition1 = item.querySelector('input[type="checkbox"]')
        const condition2 = item.querySelector('.text').textContent.toLowerCase().includes(currentText)

    
        if (currentValue === 'Complete') {
            if (condition1.checked === true && condition2) {
                item.style.display = 'flex'
            }
            else {
                item.style.display = 'none'
            }
        }

        else if  (currentValue === 'Incomplete') {
            if (condition1.checked === false && condition2) {
                item.style.display = 'flex'  
            }
            else {
                item.style.display = 'none'
            }
            
        }

        else if  (currentValue === 'All') {
            if (condition2) {
                item.style.display = 'flex'
            }
            else {
                item.style.display = 'none'
            }
        }

        else {
            item.style.display = 'none'
        }
  
    })
      
    }





    // Обработчик события на кнопку delete all
    buttonDeleteAll.addEventListener('click', () => {

        const label = document.querySelectorAll('.todo-input-checkbox')

        if (label.length === 0) return 

        const deleteArr = []

        label.forEach((elem) => {
            deleteArr.push(elem)
            elem.remove()
        })

        showUndoButton(deleteArr)
        filtredNote(form, selectCurrent)
    })




    // поиск заметок через input 
    headInput.addEventListener('input', () => {
        filtredNote(form, selectCurrent)
    })

    filtredNote(form, selectCurrent)
})
    