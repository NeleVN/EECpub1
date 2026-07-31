'use strict';

function copyToClipboard() {
  // Get the text field
  const copyText = document.getElementById("receiptOutput");

  // Copy the text inside the text field
  navigator.clipboard.writeText(copyText.textContent);

  // Alert the copied text
  alert("Copied the text: " + copyText.textContent);
}
function scrollToTop() {
  const backToTopButton = document.getElementById("backToTop");

  // Show/hide the button depending on scroll position
  window.addEventListener("scroll", () => {

    // If the user has scrolled down more than 300px
    if (window.scrollY > 300) {
      backToTopButton.style.display = "block";
    } else {
      backToTopButton.style.display = "none";
    }
  });


  // Scroll back to the top when clicked
  backToTopButton.addEventListener("click", () => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });
}
function reloadPage() {
  location.reload();
}

function generateReceipt() {
  //get all required data
  const getName = document.getElementById("customerName").value;
  const getLicense = document.getElementById("licenseName").value;
  const plan = document.querySelector(".protectionPlans");
  const getPlan = Number(plan.value);
  const getPlanTxt = plan.options[plan.selectedIndex].text;

  //this one gets the current cart
  const cartItems = getCart();

  //gotta calculate the prices here
  let cartText = `Customer: ${getName}\n<br>License: ${getLicense}\n<br>Protection plan: ${getPlanTxt} - ${getPlan}\n<br>
        \n<br>`;

  //list all the items and their amount
  cartItems.forEach(item => {
    cartText +=
      `${item.nameValue} x${item.amount} 🡆 ${item.priceValue * item.amount}\n<br>`;
  });
  //calculating all the numbers now
  const cartItemsSum = getCartTotal(cartItems);
  const taxValue = 10; //in percentage
  const taxAmount = Math.ceil((cartItemsSum/100)*taxValue);
  const total = cartItemsSum + taxAmount + getPlan;

  cartText += `\n<br>SUBTOTAL: ${cartItemsSum}\n<br>TAX (${taxValue}%): ${taxAmount}\n<br>Protection Plan: ${getPlan}\n<br>-----------------------\n<br>TOTAL: ${total}    ┅    PROTECTION PLAN: ${getPlan}`;

  //replace value output with data
  const receiptTextfield = document.getElementById("receiptOutput");
  receiptTextfield.innerHTML = cartText;
}

function generateTables() {
  const classNames = getClasses();
  const inputContainer = document.querySelector(".js-input");
  var counter = 0;
  for (const className of classNames) {
    const classData = data.filter(item => item.itemClass === className);
    const counterArray = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]; //workaround for bootstrap accordions

    let html = `
                
                <div class="accordion-item">
                    <h2 class="accordion-header">
                        <button class="accordion-button collapsed" id="js-itemClass" type="button" data-bs-toggle="collapse"
                            data-bs-target="#collapse${counterArray[counter]}" aria-expanded="false"
                            aria-controls="collapse${counterArray[counter]}">
                            ${className}
                        </button>
                    </h2>

                    <div id="collapse${counterArray[counter]}" class="accordion-collapse collapse" data-bs-parent="#accordionExample">
                        <div class="accordion-body">`;

    const subclasses = [...new Set(classData.map(item => item.itemGroup))];
    //console.log(counterArray[counter]);
    counter++;
    for (const subclass of subclasses) {
      html += `<ul class="list-group">
                                <li class="list-group-item" id="js-itemGroup">${subclass}</li>
                            </ul>

                            <table class="table table-light table-striped align-middle">

                                <thead>
                                    <tr>
                                        <th scope="col">Item Name</th>
                                        <th scope="col" class="itemPrice">Base Price</th>
                                        <th scope="col" class="itemPrev">Previous Price</th>
                                        <th scope="col" class="itemLimit">Weekly Limit</th>
                                        <th scope="col">Amount</th>
                                        <th scope="col"></th>
                                    </tr>
                                </thead>

                                <tbody class="table-group-divider">`;

      for (const item of classData) {
        if (item.itemGroup === subclass) {
          html += `<tr> 
                  <th scope="row" class="itemName" data-item-name="${item.itemName}" data-id="${item.id}">${item.itemName}</th>
                  <td class="itemPrice" data-item-price="${item.itemPrice}" data-id="${item.id}">${item.itemPrice}</td>
                  <td class="itemPrev" data-item-prev="${item.itemPrev}" data-id="${item.id}">${item.itemPrev}</td>
                  <td class="itemLimit" data-item-limit="${item.itemLimit}" data-id="${item.id}">${item.itemLimit}</td>
                  <td><input type="number" class="form-control itemAmount" min="${item.itemBulk}" max="${item.itemLimit}"
                          value="${item.itemBulk}" data-id="${item.id}"></td>
                  <td>
                      <div class="form-check">
                          <input class="form-check-input itemCheckbox" type="checkbox"
                              data-id="${item.id}">
                      </div>
                  </td>
              </tr>`;
        }
      }

      html += `</tbody></table>`;
    }
    html += `
                        </div>
                    </div>
                

            </div>`;

    inputContainer.innerHTML += html;
  }
}

function getClasses() {
  let classes = [];
  //get itemClass in an array, will decide accordion
  for (const item of data) {
    if (!classes.includes(item.itemClass)) {
      classes.push(item.itemClass);
    }
  }
  //this returns an array of all the names of the classes, can check on this for correct accordion making
  return classes;
}

const cart = [];
function addToCart() {


  const allCheckboxes = document.querySelectorAll(".itemCheckbox");
  const allNumberBoxes = document.querySelectorAll(".itemAmount");

  allCheckboxes.forEach(box => {
    box.addEventListener("change", () => {
      const id = box.dataset.id;



      //gets name amount and price matching the id
      const name = document.querySelector(`.itemName[data-id="${id}"]`);
      const price = document.querySelector(`.itemPrice[data-id="${id}"]`);
      const nameValue = name.dataset.itemName;
      const priceValue = Number(price.dataset.itemPrice);

      const amountInput = document.querySelector(`.itemAmount[data-id="${id}"]`);
      const amount = Number(amountInput.value);

      if (box.checked) {
        // Only add if it doesn't already exist
        if (!cart.find(item => item.id === id)) {
          cart.push({
            id,
            nameValue,
            priceValue,
            amount
          });
        }
      } else {
        // Remove from cart if deselected
        const index = cart.findIndex(item => item.id === id);

        if (index !== -1) {
          cart.splice(index, 1);
        }
      }

      console.log(cart);
    });
  });

  allNumberBoxes.forEach(input => {
    input.addEventListener("input", () => {
      const id = input.dataset.id;
      const amount = Number(input.value);

      //find matching checkbox
      const checkbox = document.querySelector(`.itemCheckbox[data-id="${id}"]`);

      //only actually upadte number if the checkbox is also checked
      if (checkbox.checked) {
        const item = cart.find(item => item.id === id);

        if (item) {
          item.amount = amount;
        }
      }
      console.log(cart);
    });
  });


}
function getCart() {
  return cart;
}
function getCartTotal(cartItems) {
    return cartItems.reduce((total, item) => {
        return total + (item.priceValue * item.amount);
    }, 0);
}

document.addEventListener("DOMContentLoaded", () => {
  generateTables();
  addToCart();
  scrollToTop();
});
