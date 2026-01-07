describe("Flujo de Publicar Producto (E2E)", () => {
    it("un vendedor puede loguearse, publicar un producto y ver el éxito", () => {

        const titulo = `Producto de Prueba ${Date.now()}`;

        cy.intercept('POST', 'http://localhost:8000/productos').as('publicarProducto');

        cy.visit("http://localhost:3000/login");
        cy.get('[placeholder="ejemplo@correo.com"]').type("vendedor@test.com");
        cy.get('[placeholder="Tu contraseña"]').type("password123");
        cy.get('[data-cy="login-submit"]').click();

        cy.get('.swal2-confirm').click();

        cy.url().should("eq", "http://localhost:3000/");

        cy.get('[data-cy="publicar-link-navbar"]')
            .should("be.visible")
            .click();


        cy.url().should("include", "/publicar");

        cy.get('input[name="titulo"]').type(titulo);
        cy.get('textarea[name="descripcion"]').type("Esta es una prueba E2E.");


        cy.get('input[name="stock"]').type("50");
        cy.get('[data-cy="categoria-menu"]').select("Tecnologia");

        cy.get('[data-cy="precio-moneda-select"]').select("USD");
        cy.get('[data-cy="precio-numero"]').type("70");


        cy.get('input[type="file"]').selectFile("cypress/fixtures/foto_prueba_logos.png", { force: true });


        cy.get('[data-cy="publicar-final-boton"]').click();

        cy.wait('@publicarProducto')
            .its('response.statusCode')
            .should('eq', 201);


        cy.contains("Tu producto se ha publicado correctamente.").should("be.visible");
    });
});