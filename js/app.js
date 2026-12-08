(() => {
  const products = [
    "Apple MacBook Pro",
    "Apple iPhone 17",
    "Samsung Galaxy S26",
    "Sony Wireless Headphones",
    "Logitech MX Master Mouse"
  ];

  const normalize = value => value.trim().toLowerCase();
  const findMatches = value => {
    const query = normalize(value);
    if (!query) return [];
    return products.filter(product => product.toLowerCase().includes(query));
  };
  const highlightMatch = (product, value) => {
    const index = product.toLowerCase().indexOf(value.toLowerCase());
    if (index < 0 || !value) return product;
    return `${escapeHTML(product.slice(0,index))}<mark>${escapeHTML(product.slice(index,index+value.length))}</mark>${escapeHTML(product.slice(index+value.length))}`;
  };
  const escapeHTML = text => text.replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[ch]);

  function setupBasic() {
    const input = document.querySelector("#basicSearch");
    const results = document.querySelector("#basicResults");
    const clear = document.querySelector(".basic-shell .clear-btn");
    function render() {
      const value = input.value;
      const matches = findMatches(value);
      clear.hidden = !value;
      results.hidden = !value || !matches.length;
      results.innerHTML = matches.map(product =>
        `<div class="result" role="option" tabindex="0">${escapeHTML(product)}</div>`
      ).join("");
    }
    input.addEventListener("input", render);
    clear.addEventListener("click", () => { input.value=""; render(); input.focus(); });
    results.addEventListener("click", event => {
      const item = event.target.closest(".result");
      if (item) { input.value=item.textContent; render(); }
    });
    results.addEventListener("keydown", event => {
      if (event.key === "Enter" && event.target.matches(".result")) {
        input.value=event.target.textContent; render(); input.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!event.target.closest(".basic-scene")) results.hidden=true;
    });
  }

  function setupPremium() {
    const input = document.querySelector("#premiumSearch");
    const results = document.querySelector("#premiumResults");
    const shortcut = document.querySelector(".search-shortcut");
    const clear = document.querySelector(".premium-shell .clear-btn");
    let activeIndex = -1;
    function render() {
      const value = input.value;
      const matches = findMatches(value);
      activeIndex = -1;
      clear.hidden = !value;
      shortcut.hidden = !!value;
      if (!value) {
        results.classList.remove("show");
        results.innerHTML="";
        return;
      }
      const rows = matches.map(product =>
        `<div class="premium-result" role="option" tabindex="0">${highlightMatch(product,value)}<span class="result-hint">Enter ↵</span></div>`
      ).join("");
      results.innerHTML = rows || `<div class="empty-state">No matching products found</div>`;
      results.classList.add("show");
    }
    function choose(item) {
      if (!item) return;
      input.value=item.firstChild.textContent || item.textContent.replace(/Enter ↵/,"").trim();
      results.classList.remove("show");
      clear.hidden=false;
      shortcut.hidden=true;
      input.focus();
    }
    function setActive(index) {
      const items=[...results.querySelectorAll(".premium-result")];
      if (!items.length) return;
      activeIndex=(index+items.length)%items.length;
      items.forEach((item,i)=>{
        item.classList.toggle("active",i===activeIndex);
        item.setAttribute("aria-selected",String(i===activeIndex));
      });
      items[activeIndex].focus();
    }
    input.addEventListener("input",render);
    input.addEventListener("keydown",event=>{
      if(event.key==="ArrowDown" && results.classList.contains("show")){event.preventDefault();setActive(activeIndex+1);}
      if(event.key==="ArrowUp" && results.classList.contains("show")){event.preventDefault();setActive(activeIndex-1);}
      if(event.key==="Enter" && results.classList.contains("show")){
        const items=results.querySelectorAll(".premium-result");
        if(items.length){event.preventDefault();choose(items[activeIndex>=0?activeIndex:0]);}
      }
      if(event.key==="Escape"){results.classList.remove("show");input.blur();}
    });
    results.addEventListener("click",event=>choose(event.target.closest(".premium-result")));
    results.addEventListener("keydown",event=>{
      if(event.key==="Enter" && event.target.matches(".premium-result")){event.preventDefault();choose(event.target);}
      if(event.key==="ArrowDown"){event.preventDefault();setActive(activeIndex+1);}
      if(event.key==="ArrowUp"){event.preventDefault();setActive(activeIndex-1);}
      if(event.key==="Escape"){results.classList.remove("show");input.focus();}
    });
    clear.addEventListener("click",()=>{input.value="";render();input.focus();});
    document.addEventListener("keydown",event=>{
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();input.focus();input.select();
      }
    });
    document.addEventListener("click",event=>{
      if(!event.target.closest(".premium-scene"))results.classList.remove("show");
    });
  }
  setupBasic();
  setupPremium();
})();