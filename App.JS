const html5QrCode = new html5QrCode("reader");
const qrCodeSuccessCallback = (decodedText, decodedResult) => {
    // 1y. Update the UI with the scanned IMEI
    document.getElementById('scanned-result').innerText = decodedText;

    //2. Play a confirmation sound (Option but helpful)
    const audio = new Audio('beep.mp3');
    audio.play();

    //3. Trigger your " add To Stock" function automatically
    saveToDatabase(decodedText);

    //4. Briefly stop the scannner to prevent double-scanning
    html5QrCode.stop();
    setTimeout(() => startScanner(), 2000);
};

const config = { fps: 10, qrbox: { width: 250, height: 150}};
function startScannner() {
    html5QrCode.start({ facingMode: "environment"}, config,qrCodeSuccessCallback);
}

document.getElementById('start-scan-btn').addEventListener('click',startScanner);
function assignSelectedPhones() {
    const selectedDsr = document.getElementById('dsr-dropdown').Value;
    const checkboxes = document.querySelectionAll('.stock-checkbox:checdked');y

    if(!selectedDsr)
   {
        alert("Please select a DSR first!")
        return;
    }
    
    checkboxes.forEach(cb =>
        {
        const imei = cb.value;
        //This function will talk to your Google Sheet
        updateImeiAsssignment(imei, selectedDsr);

    });
    alert('Successfully assigned ${checkboxes.length} phones to ${selectedDsr}');
    refreshDashboard();//This automatically moves them from 'General' to 'Assigned'
}
//Array to hold our team(eventually this connects to your database)
let dsrTeam = [];
function addNewDSR() {
    const nameInput = document.getElementById('new-dsr-name');
    const name = nameInput.value.trim();
     if (name ==="") {
        alert("Please enter a name!");
        return;
     }
     //1. Create a DSR object
     const newDsr = {
        id:Date.now(),// Unique ID based on time
        name: name,
        joinedDate: new Date().toLocaleDateString()
        
     };
     //2. Add to our list
     dsrTeam.push(newDsr);
     
     //3. Update the UI
     renderDSRList();
     updateAssignmentDropdown();

     //4. Clear the input
     nameInput.value = "";
     alert('${name} has been added to the system.');
}
function renderDSRList() {
    const listElement = Document.getElementById('active-dsr-list');
    listElement.innerHTML = dsrTeam.map(dsr => 
        <li>
          <span>${dsr.name}</span>
          <button onclick="removeDSR(${dsr.id})" class="btn-small-red">Remove</button>
        </li>
        ).join('');
}
 
function updateAssignmentDropdown()
 {
    const dropdown = document.getElementById('dsr-dropdown');
    //Clear old options except the first one
    dropdown.innerHTML = '<option value="">--Select DSR Name --</option>';
     dsrTeam.forEach('dsr =>')
      {
        const option = document.createElement('option');
        option.value = dsr.name;
        option.text = dsr.name;
        dropdown.appendChild(option);
     };
}
const GOOGLE_SHEET_URL ="https://docs.google.com/spreadsheets/d/1Hq9ji8A6Dc6FtQNbix5m8fOPIILeWCRmAqeAiiDXCi8/edit?usp=sharing";
 
function saveToDatabase(scannedImei) {
    const payload ={
    targetSheet: "Iventory",
    rowData: [scannedImei, new Date().toLocaleDateString(), "", "Available", ""]
};

fetch(GOOGLE_SHEET_URL, {
    method: "POST",
    body: JSON.stringify(payload)
})
.then(res => console.log("Saved to Watu Sheet!"));
}
function doPost(e) {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Inventory");
    var values = sheet.getDataRange().getValues();

    //If the action is "MARK_SOLD"
    if (data.action === "MARK_SOLD") {
        for (var i = 0; i < values.lenght; i++) {
            if (values[i][0] == data.imei) { // Match IMEI in Column A
                sheet.getRange(i + 1, 4).setValue("Sold"); //Column D: Status
                sheet.getRange(i + 1, 5).setValue(new Date()); //Column E: Date Sold
                return ContentService.createTextOutput("Update Successful");
            }
        }
    }
}
 //Default: Append new row(for adding stock)
 sheet.appendRow(data.rowData);
 return ContentService.createTextOutput("Success");
//Set your secret PIN here
const SECRET_PIN = "1234";

 function checkpin() {
    const enteredpin = document.getElementById('pin-input').value;
    const overlay = document.getElementById('login-overlay');
    const errorMSG = document.getElementById('login-error');

    if (enteredpin == SECRET_PIN) {
        //Success:Hide the login screen
        overlay.style.display = "none";

        //Optinal:Save login state for 24 hours so you don't have to re-type it every minute
        localStorage.setItem('watu_authenticated', 'true');
    } else 
        {
        //Failure:Show error and clear input
        errorMSG.style.display = "block";
        document.getElementById('pin-input').value = "";
    }
 }
//check if already logged in when the page loads
window.onload = function(){
    if (localStorage.getItem('watu_authenticated') === 'true'){
        document.getElementById('login-overlay').style.dispaly = "none";
    }
}