import { all_carts, btn_cancel, modal_edit , btn_cancel_ajout, modal_ajout , 
    ajout, btn_cancel_delet, modal_delet, confirme_delete, 
    nom, scientificName, category, exposition, quantity, ajout_name_error,
     ajout_scientificName_error, ajout_quantity_error, ajout_price_error, 
     regex_nom,regex_price,regex_quantity,regex_url, ajout_submit,
      ajout_price,ajout_image, ajout_image_error, modal_update, 
      plant_id,edit_name,edit_scientificName,edit_category,
      edit_exposition,edit_quantity,edit_price,edit_image,edit_name_error,
      edit_scientificName_error,edit_quantity_error,edit_price_error,
      edit_image_error,update_submit, btns,search_plants,
       filter_category,filter_sort, ref, total_q, total_prix,city,
       temperature,wind,precipitation,weather_advice,search_city, error_msg_not_found  } from "./dom.js";
       import {meteo, get_data} from "./api.js";
       import {key,get, set} from "./cash(localstorage).js"
       let timer = 0;
       const key_plantes = "plantes_key"
       const local_save_one = get(key)
       if(local_save_one && local_save_one.current){
        afich_meteo(get(key))
       }
function met_event(){
    city.addEventListener("change", ()=>{  
        search_city.value = "";
        add_meteo(city.value)     
    })
    search_city.addEventListener("change", ()=>{
        if(search_city.value.trim()){
        add_meteo(search_city.value.trim())
    }
    })
}
function advice(data){
    if(data.current.wind_speed_10m > 30){
        weather_advice.textContent = "Attention au vent fort";
    }
    else if(data.current.precipitation > 0){
       weather_advice.textContent = "N'oubliez pas votre parapluie"
    }
    else if(data.current.temperature_2m < 10){
         weather_advice.textContent = "Portez des vêtements chauds.";
    }
    else if(data.current.temperature_2m > 30){
        weather_advice.textContent = "Buvez beaucoup d'eau et évitez le soleil.";
    }
    else if(data.current.snowfall > 0){
        weather_advice.textContent = "Soyez prudent sur les routes.";
    }
    else {
        weather_advice.textContent= "Profitez de cette belle journée"
    }
}
function afich_meteo(data){
    temperature.textContent = `${data.current.temperature_2m} °C`;
    precipitation.textContent = `${data.current.precipitation} mm`;
    wind.textContent = `${data.current.wind_speed_10m} km/h`;
    advice(data)
}

met_event()

async function add_meteo(ville){
     clearInterval(timer)
    let data = await meteo(ville, error_msg_not_found)
    if(!data){return};
    set(key, data);
    let data_meteo = get(key)
    afich_meteo(data_meteo)
    timer = setInterval( async()=>{
        data = await meteo(ville, error_msg_not_found)
        if(!data){return};
        set(key, data);
     data_meteo= get(key);
    afich_meteo(data_meteo)}, 1800000);
    }
let plantes_data = get(key_plantes);
if (!plantes_data || !plantes_data.plants) {
    plantes_data = await get_data();
    set(key_plantes, plantes_data);
}
function manipilation_color(classe) {
    classe.forEach(function(btn) {
        btn.addEventListener("click", function() {
            classe.forEach(function(button) {
                button.classList.remove(
                    "border", "bg-green-200/70", "rounded-md", "px-3", "py-2"
                );
            });
            btn.classList.add(
                "border", "bg-green-200/70", "rounded-md", "px-3", "py-2"
            );
        });
    });
}
function reference(data){
    let c = 0;
    for(const d of data.plants){
        if(d.quantity > 0)
        {
            c++;
        }
    }
    return c;
}
manipilation_color(btns)
function ajout_palants(){
    ajout_submit.addEventListener("click", (e) =>{
        e.preventDefault();
        const nom_ = regex_nom.test(nom.value.trim().toLowerCase())
        const sname = regex_nom.test(scientificName.value.trim().toLowerCase())
        const price = regex_price.test(ajout_price.value.trim().toLowerCase())
        const quantity_ = regex_quantity.test(quantity.value.trim().toLowerCase())
        const image = regex_url.test(ajout_image.value.trim().toLowerCase()) || ajout_image.value.trim() === "";
        if(!nom_)
        {
            ajout_name_error.textContent = "Please enter a valid plant name.";
            ajout_name_error.classList.add("text-red-500");
        }
        else{
            ajout_name_error.textContent = "";
        }
        if(!sname){
            ajout_scientificName_error.textContent = "Please enter a valid scientific name."
            ajout_scientificName_error.classList.add("text-red-500");
        }
        else{
            ajout_scientificName_error.textContent = ""
        }
        if(!price){
            ajout_price_error.textContent = "Please enter a valid price";
            ajout_price_error.classList.add("text-red-500");
        }
        else{
            ajout_price_error.textContent = "";
        }
        if(!quantity_ ){
            ajout_quantity_error.textContent = "Please enter a valid quantity."
             ajout_quantity_error.classList.add("text-red-500");
        }
        else{
            ajout_quantity_error.textContent = "";
        }
        if(!image){
            ajout_image_error.textContent = "Please enter a valid image URL.";
            ajout_image_error.classList.add("text-red-500");
        }
        else{
            ajout_image_error.textContent = "";
        }
       if(!nom_ || !sname || !price || !quantity_  || !image || category.value === "" || exposition.value === "" ){
            return
        }
        else if((plantes_data.plants.some(item=> item.name.toLowerCase() === nom.value.trim().toLowerCase()))){
            ajout_name_error.textContent = "Ce nom existe déjà ";
            ajout_name_error.classList.add("text-red-500");
            return;
        }
        else{
            const plante = {id:Date.now(), name:nom.value.trim().toLowerCase(), scientificName:scientificName.value.trim().toLowerCase(),
                 category:category.value, price:Number(ajout_price.value.trim()),quantity:Number(quantity.value.trim()),
                  exposition:exposition.value, image:ajout_image.value.trim() || "./img/image.png"}

            plantes_data.plants.push(plante);
            set(key_plantes, plantes_data);
            let data  = get(key_plantes);
            all_carts.innerHTML = ""; 
            console.log(plante)
            modal_ajout.classList.add("hidden");
            modal_ajout.querySelector("form").reset();
            afich_carts(data)
        }
    })
}
let plante_who_edited = null;
function update_cart(data){
     plante_who_edited = data;
     plant_id.value = data.id;
    edit_name.value = data.name;
    edit_scientificName.value = data.scientificName;
    edit_category.value = data.category;
    edit_exposition.value = data.exposition;
    edit_quantity.value = data.quantity;
    edit_price.value = data.price;
    edit_image.value = data.image;
     edit_name_error.textContent = "";
    edit_scientificName_error.textContent = "";
    edit_quantity_error.textContent = "";
    edit_price_error.textContent = "";
    edit_image_error.textContent = "";

    modal_edit.classList.remove("hidden")
    update_submit.addEventListener("click", (e) => {
        e.preventDefault();
    const nom_ = regex_nom.test(edit_name.value.trim().toLowerCase());
    const sname = regex_nom.test(edit_scientificName.value.trim().toLowerCase());
    const price = regex_price.test(edit_price.value.trim());
    const quantity_ = regex_quantity.test(edit_quantity.value.trim());
    const image = regex_url.test(edit_image.value.trim()) || edit_image.value.trim() === "";

    if (!nom_) {
        edit_name_error.textContent = "Please enter a valid plant name.";
    } else {
        edit_name_error.textContent = "";
    }

    if (!sname) {
        edit_scientificName_error.textContent = "Please enter a valid scientific name.";
    } else {
        edit_scientificName_error.textContent = "";
    }

    if (!price) {
        edit_price_error.textContent = "Please enter a valid price.";
    } else {
        edit_price_error.textContent = "";
    }

    if (!quantity_) {
        edit_quantity_error.textContent = "Please enter a valid quantity.";
    } else {
        edit_quantity_error.textContent = "";
    }

    if (!image) {
        edit_image_error.textContent = "Please enter a valid image URL.";
    } else {
        edit_image_error.textContent = "";
    }

    if (!nom_ || !sname || !price || !quantity_ || !image) {
        return;
    }

    plante_who_edited.name = edit_name.value.trim().toLowerCase();
    plante_who_edited.scientificName = edit_scientificName.value.trim().toLowerCase();
    plante_who_edited.category = edit_category.value;
    plante_who_edited.exposition = edit_exposition.value;
    plante_who_edited.price = Number(edit_price.value.trim());
    plante_who_edited.quantity = Number(edit_quantity.value.trim());
    plante_who_edited.image = edit_image.value.trim() || "./img/image.png";
    all_carts.innerHTML = "";
    modal_update.classList.add("hidden");
    modal_edit.querySelector("form").reset();
    const data = get(key_plantes);
    set(key_plantes, plantes_data);
afich_carts(plantes_data);
plante_who_edited = null;
});
}
let to_save_who_delet = null
function add_carts(data){
    let card = document.createElement("div")
    card.className = "card border border-gray-200 rounded-xl overflow-hidden bg-white min-h-80";
    card.innerHTML = ` <div class="relative"><img class="w-full h-70 object-cover object-center" src="${data.image}" alt="">
    <span class=" stock absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs hidden">
        Stock critique
    </span>
</div>
        <div class="p-3 ">
            <h3 class=" name font-bold text-gray-800">${data.name}</h3>
            <p class="text-sm italic text-gray-500 mt-1">${data.scientificName}</p>
            <div class="flex justify-between">
            <span class="inline-block bg-green-100 text-green-800 text-xs rounded-full px-2 py-1 mt-1 gg">${data.category}</span>
            <span class="bg-yellow-100 text-yellow-800 text-sm px-3 py-1 rounded-full">${data.exposition}</span>
            </div>
            <div class="flex justify-between text-sm mt-2">
                <p class="qq">Quantité : ${data.quantity}</p>
                
                <p class=" pp font-bold">${data.price} DH</p>
            </div>
            
            <div class="flex gap-2 mt-2">
                <button class=" modif flex-1 border border-green-600 text-green-700 rounded-md py-2 text-sm hover:bg-green-50">
                    Modifier
                </button>
                <button class=" delet flex-1 border border-red-400 text-red-600 rounded-md py-2 text-sm hover:bg-red-50">
                    Supprimer
                </button>
            </div>`
            //update
            const modif = card.querySelector(".modif")
            modif.addEventListener("click",() => {
                update_cart(data)
            })
            const delet = card.querySelector(".delet");
            delet.addEventListener("click", () => {
            modal_delet.classList.toggle("hidden")
            to_save_who_delet= data.id
        })
            open_modal(modif, modal_edit)
            const stock = card.querySelector(".stock")
            if(data.quantity <= 5){
                stock.classList.remove("hidden")
            }
            else{
                stock.classList.add("hidden")
            }
            all_carts.append(card);
}

confirme_delete.addEventListener("click", () =>{
            
           plantes_data.plants = plantes_data.plants.filter(item => item.id !== to_save_who_delet)
            modal_delet.classList.add("hidden")
            all_carts.innerHTML = "";
            afich_carts(plantes_data)
            set(key_plantes, plantes_data);
            to_save_who_delet = null
        })
function sort_order(data,method){
    if(method === "Nom A-Z"){
        return [...data].sort((a, b) => a.name.localeCompare(b.name));
    }
    else if(method === "Nom Z-A"){
        return [...data].sort((a, b) => b.name.localeCompare(a.name));
    }
    else if(method === "Prix croissant"){
        return [...data].sort((a,b) => a.price - b.price)
    }
    else if(method === "Prix décroissant"){
        return [...data].sort((a,b) => b.price - a.price)
    }
    else if(method === "Quantité croissante"){
        return [...data].sort((a,b) => a.quantity - b.quantity)
    }
    else if(method === "Quantité décroissante"){
        return [...data].sort((a,b) => b.quantity - a.quantity)
    }
    return data;
}
const list = { name: "", category: "", order: "Nom A-Z" };
function lisner(){
    filter_sort.addEventListener("change", () => {
        list.order = filter_sort.value;
        filter_carts();
    });
    search_plants.addEventListener("input", () => {
        list.name = search_plants.value.trim().toLowerCase();
        filter_carts();
    });
    filter_category.addEventListener("change", () => {
        list.category = filter_category.value;
        filter_carts();
    });
}

  
function filter_carts(){

console.log(plantes_data.plants);

    all_carts.innerHTML = "";
    const filtred = plantes_data.plants.filter(c => {
    return (list.category === "" || c.category === list.category) && (c.name.toLowerCase().includes(list.name))
    })
    const sorted = sort_order(filtred, list.order);
    all_carts.innerHTML = "";

    afich_carts({plants:sorted})
}
lisner()
filter_carts()

function modal_seprime(clas, modal){
clas.addEventListener("click", () => {
            modal.classList.toggle("hidden")

        })}
        modal_seprime(btn_cancel_delet, modal_delet)
function close_modal(clas, modal){
    clas.forEach(element => {
        element.addEventListener("click", () =>{
            modal.classList.add("hidden")
        })
    });
}
function open_modal(clas, modal){
    clas.addEventListener("click", () => {
        modal.classList.remove("hidden")
    })
}
close_modal(btn_cancel, modal_edit);
close_modal(btn_cancel_ajout, modal_ajout)
open_modal(ajout, modal_ajout)
 function afich_carts(data){     
    ref.textContent = reference(data);
total_prix.textContent = data.plants.reduce((acc, item)=>{   
return acc + item.price * item.quantity;
},0)
total_q.textContent = data.plants.reduce((acc, item)=>{   
return acc + item.quantity;
},0)
    all_carts.innerHTML = "";
    if(data.plants.length === 0){
        const c = document.createElement("div")
        c.className = "col-span-3 w-full min-h-[300px] flex flex-col items-center justify-center text-center";
         c.innerHTML = `
            <i class="fa-solid fa-seedling text-5xl text-green-300 mb-4"></i>
            <p class="text-gray-500 text-lg font-medium">Aucune plante trouvée</p>
            <p class="text-gray-400 text-sm mt-2">
                Essayez de modifier votre recherche ou vos filtres.
            </p>
        `
all_carts.append(c);
return        
    }
    data.plants.forEach(element => {

        add_carts(element)
    });
}
ajout_palants();
afich_carts(plantes_data);
