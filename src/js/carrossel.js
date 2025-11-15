document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("projects-list");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");

  if (!list || !prevBtn || !nextBtn) return; // Sai se faltar algum elemento

  const items = Array.from(list.children);
  const numItems = items.length;
  let currentIndex = 0;
  let isAnimating = false;

  // Define a largura do item para 100% do pai (w-full) no mobile.
  // O valor será recalculado em 'setupCarousel' quando a tela for maior que 'sm'.
  let itemWidth = list.parentElement.offsetWidth;

  // Checa se está em mobile (largura de tela menor que 640px do Tailwind 'sm')
  const isMobile = () => window.innerWidth < 640;

  // Função para configurar (clones e posição inicial)
  const setupCarousel = () => {
    // Remove clones antigos antes de reconfigurar
    list.querySelectorAll(".clone").forEach((clone) => clone.remove());
    items.forEach((item) => (item.style.transform = "")); // Reseta transform nos originais

    // Recalcula a largura do item. Precisa ser feito aqui.
    // No mobile, a largura é 100% da viewport visível do carrossel.
    itemWidth = list.parentElement.offsetWidth;

    if (isMobile() && numItems > 1) {
      // 1. Clona o último (para o início) e o primeiro (para o final)
      const firstClone = items[numItems - 1].cloneNode(true);
      firstClone.classList.add("clone");
      list.insertBefore(firstClone, items[0]);

      const lastClone = items[0].cloneNode(true);
      lastClone.classList.add("clone");
      list.appendChild(lastClone);

      // Define o índice inicial para o primeiro item ORIGINAL (índice 1, pois o 0 é o clone)
      currentIndex = 1;

      // Move a lista para a posição inicial (o primeiro item original)
      list.style.transition = "none";
      list.style.transform = `translateX(-${currentIndex * itemWidth}px)`;

      // Força o reflow para aplicar o 'none' antes de reativar a transição
      list.offsetWidth;
      list.style.transition = "transform 0.5s ease-in-out";

      // Exibe os botões (hidden sm:flex)
      prevBtn.style.display = "flex";
      nextBtn.style.display = "flex";
    } else {
      // Modo Desktop: reseta tudo para o layout de grid
      currentIndex = 0;
      list.style.transition = "none";
      list.style.transform = "translateX(0)";

      // Oculta os botões
      prevBtn.style.display = "none";
      nextBtn.style.display = "none";
    }
  };

  // Função principal para mover o carrossel
  const moveCarousel = () => {
    if (isAnimating) return;
    isAnimating = true;

    list.style.transform = `translateX(-${currentIndex * itemWidth}px)`;

    // Verifica se chegamos a um clone (lógica de loop infinito)
    setTimeout(() => {
      const totalItemsWithClones = numItems + 1; // 1 clone de cada lado, N + 2 no total.

      if (currentIndex === 0) {
        // Voltou para o clone inicial -> Teletransporta para o último original
        currentIndex = numItems;
        list.style.transition = "none";
        list.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
      } else if (currentIndex === totalItemsWithClones) {
        // Avançou para o clone final -> Teletransporta para o primeiro original
        currentIndex = 1;
        list.style.transition = "none";
        list.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
      }

      // Reativa a transição
      list.offsetWidth;
      list.style.transition = "transform 0.5s ease-in-out";
      isAnimating = false;
    }, 500); // Igual à duração da transição no CSS
  };

  // Event Listeners para os botões
  nextBtn.addEventListener("click", () => {
    if (!isMobile() || isAnimating) return;
    currentIndex++;
    moveCarousel();
  });

  prevBtn.addEventListener("click", () => {
    if (!isMobile() || isAnimating) return;
    currentIndex--;
    moveCarousel();
  });

  // Inicializa e reconfigura em redimensionamento (para trocar entre carrossel e grid)
  window.addEventListener("resize", () => {
    clearTimeout(window.resizeTimer);
    window.resizeTimer = setTimeout(setupCarousel, 250); // Debounce
  });

  // Inicializa o carrossel
  setupCarousel();
});
