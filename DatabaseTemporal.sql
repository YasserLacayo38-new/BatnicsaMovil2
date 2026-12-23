create database BatnicsaMovil
go
use BatnicsaMovil

go 

create table linea
(
	codigoLinea char(2) primary key,
	descripcion varchar(60) not null
)
create table Vendedor
(
	codigoVendedor varchar(3) not null primary key,
	nombre varchar(50) not null,
	abreviatura char(2) not null,
	telefono char(9) null
)
go

create table ListaPrecio
(
	codigoListaPrecio varchar(2) not null primary key,
	descripcion varchar(50) not null,
	porcentaje decimal(18,2) not null,
	precioBase bit default 0
)
go
create table Cliente
(
	codigoCliente varchar(10) not null primary key,
	nombreCliente varchar(50) not null,
	codigoVendedor varchar(3) not null foreign key (codigoVendedor) references Vendedor(codigoVendedor),
	codigoListaPrecio varchar(2) not null
)

go 

create table Modelo
(
	codigoModelo varchar(10) primary key not null,	
	codigo_vta varchar(50) not null,
	codigoLinea char(2) not null foreign key(codigoLinea)  references Linea(codigoLinea),
	descripcion varchar(60) not null,
	precioVenta numeric(18,2),
	tipoBateria char(1)
)

go

create table Remision
(
	idRemision int not null primary key ,
	numcom char(10) NOT NULL, --se toma de la base datos Batnicsa
	codigoVendedor varchar(3) not null foreign key (codigoVendedor) references Vendedor(codigoVendedor),
	fechaRemision datetime not null,
)
go 
create table RemisionDetalle
(
	idRemisionDetalle int not null  ,
	numcom char(10) NOT NULL, --se toma de la base datos Batnicsa
	codigoModelo varchar(10) not null foreign key(codigoModelo) references Modelo(codigoModelo),
	cantidad integer not null,
	 CONSTRAINT PK_RemisionDetalle
        PRIMARY KEY (idRemisionDetalle, numcom, codigoModelo)
)
go
create table Inventario
(
	idInventario int primary Key identity(1,1),
	codigoModelo varchar(10) not null foreign key(codigoModelo) references Modelo(codigoModelo),
	codigoVendedor varchar(3) not null foreign key (codigoVendedor) references Vendedor(codigoVendedor),
	cantidadActual int not null,
	cantidadInicial int not null
)

go 
create table Proforma
(
	idProforma UNIQUEIDENTIFIER primary key,
	NumeroProforma int not null,
	codigoCliente varchar(10) not null,
	codigoVendedor varchar(3) not null,
	codigoListaPrecio varchar(2) not null,
	tipoIva int,
	tipo int not null,
	fechaVenta Datetime not null,
	ventaBruta decimal(18, 2) NOT NULL,
	Observacion varchar(250) null,
	descuento decimal(18, 2) NOT NULL,
	ventaTot decimal(18, 2),
	sincronizada bit default 0,
	valida bit default 1
)
go

create table ProformaDetalle
(
	idProformaDetalle UNIQUEIDENTIFIER primary key,
	idProforma UNIQUEIDENTIFIER foreign key (idProforma) references Proforma(idProforma),
	codigoModelo varchar(10) not null foreign key(codigoModelo) references Modelo(codigoModelo),
	cantidad int not null,
	precioVenta decimal(18, 2) NOT NULL,
	fecha datetime not null,
	garantias varchar(50) not null,
	valida bit default 1
)
go
create table VendedoresDevice
(
	idDevice varchar(50) primary key,
	codigoVendedor varchar(3) not null foreign key (codigoVendedor) references Vendedor(codigoVendedor) ,
	activo bit default 1
)
go
create table AdminDevice
(
	idDevice varchar(30)
)
go
create table VendedoresNumProforma
(
	idVendedoresNumProforma int primary key identity(1,1),
	NumeroProforma int not null,
	codigoVendedor varchar(3) not null foreign key (codigoVendedor) references Vendedor(codigoVendedor)
)
go
create table Constantes
(
	idConstante int primary key identity(1,1),
	codigoConstante varchar(5) not null,
	descripcion varchar(30) not null,
	valor varchar(60) not null,
	validoDesde Date not null,
	ValidoHasta  Date,
	activo bit 
)
go
insert into Constantes (codigoConstante, descripcion ,valor, validoDesde, activo) values('TC', 'Tasa de cambio del dolar', '37', '20250101', 1)
go
insert into Constantes (codigoConstante, descripcion, valor, validoDesde, activo) values('RUC', 'Numero Ruc', 'J0110000015660', '20250101', 1)
go
insert into Constantes (codigoConstante, descripcion, valor, validoDesde, activo) values('SW', 'Sitio web ', 'www.batnicsa.com', '20250101', 1)
go
insert into Constantes (codigoConstante, descripcion, valor, validoDesde, activo) values('TFC', 'Telefono claro', '8618-4341', '20250101', 1)
go
insert into Constantes (codigoConstante, descripcion, valor, validoDesde, activo) values('DIR', 'Direccion', 'Clinica Don Bosco 1/2 c. Oeste. Managua Nicaragua', '20250101', 1)
go
insert into Constantes (codigoConstante, descripcion ,valor, validoDesde, activo) values('IVA', 'Valor del IVA', '0.15', '20250101', 1)
go

create procedure spGetLineasFromDatabase
as
begin
 SET NOCOUNT ON;

    BEGIN TRY

        BEGIN TRANSACTION;

        CREATE TABLE #TmpLineas
        (
            codigo CHAR(2) NOT NULL,
            descripcion varCHAR(60) NOT NULL
        );

        INSERT INTO #TmpLineas
        (
            codigo,
            descripcion
        )
        SELECT
            TRIM(codigo),
            TRIM(descrip)
        FROM Batnicsa.dbo.inv_lineas;

        INSERT INTO Linea
        (
            codigoLinea,
            descripcion
        )
        SELECT
            t.codigo,
            t.descripcion
        FROM #TmpLineas t
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM Linea l
            WHERE l.codigoLinea = t.codigo
        );

        COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Se ha trasladado la data exitosamente.' AS Mensaje;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje;

    END CATCH
end
go
create procedure spGetClientesFromDatabase
@IdDevice varchar(50)
as
begin
	SET NOCOUNT ON;	
	begin try
		BEGIN TRANSACTION;

		IF OBJECT_ID('tempdb..#TmpClientes') IS NOT NULL
			DROP TABLE #TmpClientes;

		select @IdDevice = TRIM(@IdDevice)

		declare @CodigoVendedor varchar(3)
		select @CodigoVendedor = codigoVendedor from VendedoresDevice where idDevice = @IdDevice

		IF @CodigoVendedor IS NULL
		BEGIN
			SELECT
			    -1 AS EstadoProcedure,
			    'No existe un vendedor asociado al dispositivo.' AS Mensaje;

			ROLLBACK TRANSACTION;
			RETURN;
		END

		create table #TmpClientes
		(
			codigoCliente varchar(10) not null,
			nombreCliente varchar(50) not null,
			codigoVendedor varchar(3) not null,
			codigoListaPrecio varchar(2) not null
		)

		insert into #TmpClientes (codigoCliente, nombreCliente, codigoVendedor, codigoListaPrecio)
		select codig_clie, TRIM(nombr_clie), cod_vend, lista_precio  from Batnicsa.dbo.cmae02 where cod_vend = @CodigoVendedor

		insert into Cliente (codigoCliente, nombreCliente, codigoVendedor, codigoListaPrecio)
		select tmpcli.codigoCliente, tmpcli.nombreCliente, tmpcli.codigoVendedor, tmpcli.codigoListaPrecio from #TmpClientes as tmpcli where not Exists( SELECT 1 from cliente where codigoCliente = tmpcli.codigoCliente)

		commit tran
		select 1 as EstadoProcedure, 'Se ha trasladado la data exitosamente' as Mensaje
	end try
	begin catch
	 IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

	SELECT -1 as EstadoProcedure, ERROR_MESSAGE() as Mensaje;
	
	end catch     
end

go




CREATE PROCEDURE spGetListaPrecioFromDatabase
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        BEGIN TRANSACTION;

        CREATE TABLE #TmpListaPrecio
        (
            codigoListaPrecio VARCHAR(2) NOT NULL,
            descripcion VARCHAR(50) NOT NULL,
			porcentaje decimal(18,2) not null,
			precioBase bit default 0
        );

        INSERT INTO #TmpListaPrecio
        (
            codigoListaPrecio,
            descripcion,
			porcentaje,
			precioBase
        )
        SELECT
            TRIM(codigo),
            TRIM(descrip),
			porciento_vta,
			PrecioBase
        FROM Batnicsa.dbo.inv_tipprecios;

        INSERT INTO ListaPrecio
        (
            codigoListaPrecio,
            descripcion,
			porcentaje,
			precioBase
        )
        SELECT
            t.codigoListaPrecio,
            t.descripcion,
			porcentaje,
			precioBase
        FROM #TmpListaPrecio t
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM ListaPrecio lp
            WHERE lp.codigoListaPrecio = t.codigoListaPrecio
        );

        COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Se ha trasladado la data exitosamente.' AS Mensaje;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje;

    END CATCH
END

GO

CREATE PROCEDURE spGetVendedoresFromDatabase
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        BEGIN TRANSACTION;

        CREATE TABLE #TmpVendedores
        (
            codigoVendedor VARCHAR(3) NOT NULL,
            nombre VARCHAR(50) NOT NULL,
			abreviatura char(2) not null
        );

        INSERT INTO #TmpVendedores
        (
            codigoVendedor,
            nombre,
			abreviatura
        )
        SELECT
            TRIM(codigo),
            TRIM(nombre),
			TRIM(abreviatura)
        FROM Batnicsa.dbo.cmae07;

        INSERT INTO Vendedor
        (
            codigoVendedor,
            nombre,
			abreviatura
        )
        SELECT
            t.codigoVendedor,
            t.nombre,
			t.abreviatura
        FROM #TmpVendedores t
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM Vendedor v
            WHERE v.codigoVendedor = t.codigoVendedor
        );

        COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Se ha trasladado la data exitosamente.' AS Mensaje;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje;

    END CATCH
END
GO

create or alter PROCEDURE spGetModelosFromDatabase
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY


        BEGIN TRANSACTION;

        CREATE TABLE #TmpModelos
        (
            codigoModelo VARCHAR(10) NOT NULL,
            codigo_vta VARCHAR(50) NOT NULL,
			codigoLinea char(2) not null,
            descripcion VARCHAR(60) NOT NULL,
            precioVenta NUMERIC(18,2) NOT NULL,
			tipoBateria char(1) not null
        );

        INSERT INTO #TmpModelos
        (
            codigoModelo,
            codigo_vta,
			codigoLinea,
            descripcion,
            precioVenta,
			tipoBateria
        )
        SELECT
            codigo,
            TRIM(codigo_vta),
			model.linea,
           TRIM(desart),
            pre.precio,
			model.tipo_bateria
        FROM Batnicsa.dbo.inv_maestro model
		inner join Batnicsa.dbo.inv_precios pre on model.codigo = pre.tp_producto and pre.tp_precio = 3
		--where model.linea in (1, 2)
		; -- el 3 es porque es su precio base , y el 1, 2 es porque son de la linea de baterias

        INSERT INTO Modelo
        (
            codigoModelo,
            codigo_vta,
			codigoLinea,
            descripcion,
            precioVenta,
			tipoBateria
        )
        SELECT
            t.codigoModelo,
            t.codigo_vta,
			t.codigoLinea,
            t.descripcion,
            t.precioVenta,
			t.tipoBateria
        FROM #TmpModelos t
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM Modelo m
            WHERE m.codigoModelo = t.codigoModelo
        );

        COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Se ha trasladado la data exitosamente.' AS Mensaje;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje;

    END CATCH
END
GO
--exec spGetRemisionesFromBatnicsaDatabase '2026-06-09', '192.168.1.1'
create procedure spGetRemisionesFromDatabase
@FechaRemision Date,
@IdDevice varchar(50)
as
begin

	SET NOCOUNT ON;	

	begin try
		BEGIN TRANSACTION;

		select @IdDevice = TRIM(@IdDevice)

		declare @CodigoVendedor varchar(3)
		select @CodigoVendedor = codigoVendedor from VendedoresDevice where idDevice = @IdDevice

		IF @CodigoVendedor IS NULL
		BEGIN
			SELECT
			    -1 AS EstadoProcedure,
			    'No existe un vendedor asociado al dispositivo' AS Mensaje;

			ROLLBACK TRANSACTION;
			RETURN;
		END

		declare @CodigoBodega varchar(3)
		Select @CodigoBodega = Cod_Bodega from Batnicsa.dbo.inv_bodegaVendedor where Cod_Vendedor = @CodigoVendedor


		insert into Remision (idRemision,numcom, fechaRemision, codigoVendedor)
		select IdNumero,numcom, fecha, @CodigoVendedor from Batnicsa.dbo.inv_salgen 
		where fecha =  @FechaRemision and revertida <> '*' and bod_destino = @CodigoBodega and tipom = 7 and NOT EXISTS(select 1 from Remision where idRemision = IdNumero )  --traerse solo remisiones traslado entre bodega, el caracter '*' indica que esta anulada

		insert into RemisionDetalle(idRemisionDetalle,numcom, codigoModelo, cantidad)
		select det.IdNumero,det.numcom, det.codigo, det.cantidad from Batnicsa.dbo.inv_salgen as gen
		inner join Batnicsa.dbo.inv_saldet det on gen.numcom = det.numcom
		where gen.fecha =  @FechaRemision and gen.bod_destino = @CodigoBodega and gen.revertida <> '*' and det.revertida <> '*' and gen.tipom = 7 and det.tipom = 7 and NOT EXISTS (select 1 from RemisionDetalle where idRemisionDetalle = det.IdNumero and numcom = det.numcom and codigoModelo = det.codigo)

		COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Se ha trasladado la data exitosamente.' AS Mensaje;

	end try
	begin catch
		IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje;
	end catch
	
end
go
CREATE OR ALTER PROCEDURE spGetInventarioFromDatabase
    @Anio CHAR(4),
    @Mes CHAR(2),
    @IdDevice VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
	 SET XACT_ABORT ON;
    BEGIN TRY

        BEGIN TRANSACTION;

		-- BLOQUEOS EXCLUSIVOS
		SELECT TOP (1) 1
		FROM Batnicsa.dbo.inv_salgen WITH (TABLOCKX, HOLDLOCK);

		SELECT TOP (1) 1
		FROM Batnicsa.dbo.inv_saldet WITH (TABLOCKX, HOLDLOCK);

		DECLARE @FechaInicio DATE = DATEFROMPARTS(@Anio, @Mes, 1);
		DECLARE @FechaFin DATE = EOMONTH(@FechaInicio);

        -- Limpiar espacios del dispositivo
        SET @IdDevice = TRIM(@IdDevice);


        -- =========================================================
        -- Obtener vendedor asociado al dispositivo
        -- =========================================================

        DECLARE @CodigoVendedor VARCHAR(3);

        SELECT @CodigoVendedor = codigoVendedor
        FROM VendedoresDevice
        WHERE idDevice = @IdDevice;


        IF @CodigoVendedor IS NULL
        BEGIN
            ROLLBACK TRANSACTION;

            SELECT
                -1 AS EstadoProcedure,
                'No existe un vendedor asociado al dispositivo' AS Mensaje;

            RETURN;
        END;


        -- =========================================================
        -- Obtener bodega del vendedor
        -- =========================================================

        DECLARE @CodigoBodega VARCHAR(3);

        SELECT @CodigoBodega = Cod_Bodega
        FROM Batnicsa.dbo.inv_bodegaVendedor
        WHERE Cod_Vendedor = @CodigoVendedor;


        IF @CodigoBodega IS NULL
        BEGIN
            ROLLBACK TRANSACTION;

            SELECT
                -1 AS EstadoProcedure,
                'No existe una bodega asociada al vendedor' AS Mensaje;

            RETURN;
        END;


        -- =========================================================
        -- Construir nombre de columna dinámico
        -- =========================================================

        DECLARE @SQL NVARCHAR(MAX);
        DECLARE @Campo NVARCHAR(20);

        SET @Campo = 'Salini' + @Mes;


        -- =========================================================
        -- Tabla temporal
        -- =========================================================

           CREATE TABLE #InventarioInicial
		(
			codigoModelo VARCHAR(10) NOT NULL,
			codigoVendedor VARCHAR(3) NOT NULL,
			saldoInicial DECIMAL(18, 2) NOT NULL,
			cantidadEntradas DECIMAL(18, 2) NOT NULL DEFAULT 0,
			cantidadProformas DECIMAL(18, 2) NOT NULL DEFAULT 0
		);


        -- =========================================================
        -- Consulta dinámica
        -- =========================================================

        SET @SQL = '
            INSERT INTO #InventarioInicial
            (
                codigoModelo,
                codigoVendedor,
                saldoInicial
            )
            SELECT
                sal.codigo,
                bv.Cod_Vendedor,
                sal.' + QUOTENAME(@Campo) + '
            FROM Batnicsa.dbo.inv_saldos sal
            INNER JOIN Batnicsa.dbo.inv_bodegaVendedor bv
                ON sal.bodega = bv.Cod_Bodega
			inner join Modelo mol on sal.codigo = mol.codigoModelo
            WHERE sal.año = @Anio
              AND sal.bodega = @CodigoBodega;
        ';


        EXEC sp_executesql
            @SQL,
            N'@Anio CHAR(4), @CodigoBodega VARCHAR(3)',
            @Anio = @Anio,
            @CodigoBodega = @CodigoBodega;

       -- =========================================================
			-- 1. Obtener las entradas de inventario del mes
			-- =========================================================
			
			SELECT
			    a.codigo AS codigoModelo,
			    SUM(a.cantidad) AS cantidad
			INTO #EntradasInventario
			FROM Batnicsa.dbo.inv_entdet AS a
			INNER JOIN Batnicsa.dbo.inv_entgen AS b
			    ON b.año = a.año
			    AND b.sucursal = a.sucursal
			    AND b.tipom = a.tipom
			    AND b.numcom = a.numcom
			WHERE CAST(b.fecha AS DATE) BETWEEN @FechaInicio AND @FechaFin
			    AND b.revertida = ''
			    AND b.bod_origen = '001'
			    AND b.cod_bod = @CodigoBodega
			    AND b.tipom = '005'
			GROUP BY a.codigo;
			-- =========================================================
			-- 2. Obtener las salidas por proformas del mes
			-- =========================================================
			
			SELECT
			    pd.codigoModelo,
			    SUM(pd.cantidad) AS cantidad
			INTO #SalidasProformas
			FROM Proforma AS p
			INNER JOIN ProformaDetalle AS pd
			    ON p.idProforma = pd.idProforma
			WHERE CAST(p.fechaVenta AS DATE) BETWEEN @FechaInicio AND @FechaFin
			    AND p.codigoVendedor = @CodigoVendedor
			    AND p.valida = 1
			    AND pd.valida = 1
			GROUP BY pd.codigoModelo;

			-- =========================================================
			-- 3. Actualizar los movimientos de cada modelo
			-- =========================================================
			
			UPDATE i
			SET
			    i.cantidadEntradas = ISNULL(e.cantidad, 0),
			    i.cantidadProformas = ISNULL(p.cantidad, 0)
			FROM #InventarioInicial AS i
			LEFT JOIN #EntradasInventario AS e
			    ON i.codigoModelo = e.codigoModelo
			LEFT JOIN #SalidasProformas AS p
			    ON i.codigoModelo = p.codigoModelo;

			-- =========================================================
			-- 4. Actualizar los registros existentes en Inventario
			-- =========================================================
			
			UPDATE i
			SET
			    i.cantidadInicial = CAST(t.saldoInicial AS INT),
			    i.cantidadActual = CAST(
			        t.saldoInicial
			        + t.cantidadEntradas
			        - t.cantidadProformas
			        AS INT
			    )
			FROM Inventario AS i
			INNER JOIN #InventarioInicial AS t
			    ON i.codigoModelo = t.codigoModelo
			    AND i.codigoVendedor = t.codigoVendedor;

        -- =========================================================
		-- 5. Insertar los modelos que todavía no existen
		-- =========================================================
		
		INSERT INTO Inventario
		(
		    codigoModelo,
		    codigoVendedor,
		    cantidadActual,
		    cantidadInicial
		)
		SELECT
		    t.codigoModelo,
		    t.codigoVendedor,
		    CAST(
		        t.saldoInicial
		        + t.cantidadEntradas
		        - t.cantidadProformas
		        AS INT
		    ),
		    CAST(t.saldoInicial AS INT)
		FROM #InventarioInicial AS t
		WHERE NOT EXISTS
		(
		    SELECT 1
		    FROM Inventario AS i
		    WHERE i.codigoModelo = t.codigoModelo
		      AND i.codigoVendedor = t.codigoVendedor
		);
        -- =========================================================
        -- Todo salió correctamente
        -- =========================================================

        COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Inventario sincronizado correctamente' AS Mensaje;

    END TRY
    BEGIN CATCH

        -- Si existe una transacción activa, revertirla
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje,
            ERROR_NUMBER() AS NumeroError,
            ERROR_LINE() AS LineaError;

    END CATCH;

END;
go
CREATE OR ALTER PROCEDURE spSendProformasToDatabase
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        BEGIN TRANSACTION;

        -- =========================================================
        -- Tabla temporal
        -- =========================================================

		declare @Tasa decimal (18,6)

		select @Tasa = CAST(valor as decimal(18,6)) from Constantes where codigoConstante = 'TC' and activo = 1


        CREATE TABLE #Proformas
        (
			id int primary key identity(1,1),
            idProforma UNIQUEIDENTIFIER,
            NumeroProforma INT NOT NULL,
            codigoCliente VARCHAR(10) NOT NULL,
            codigoVendedor VARCHAR(3) NOT NULL,
            codigoListaPrecio VARCHAR(2) NOT NULL,
            tipoIva INT,
            tipo INT NOT NULL,
            fechaVenta DATETIME NOT NULL,
            ventaBruta DECIMAL(18, 2) NOT NULL,
            Observacion VARCHAR(250) NULL,
            descuento DECIMAL(18, 2) NOT NULL,
            ventaTot DECIMAL(18, 2)
        );


        -- =========================================================
        -- Obtener proformas válidas y no sincronizadas
        -- =========================================================

        INSERT INTO #Proformas
        (
            idProforma,
            NumeroProforma,
            codigoCliente,
            codigoVendedor,
            codigoListaPrecio,
            tipoIva,
            tipo,
            fechaVenta,
            ventaBruta,
            Observacion,
            descuento,
            ventaTot
        )
        SELECT
            idProforma,
            NumeroProforma,
            codigoCliente,
            codigoVendedor,
            codigoListaPrecio,
            tipoIva,
            tipo,
            fechaVenta,
            ventaBruta,
            Observacion,
            descuento,
            ventaTot
        FROM Proforma
        WHERE valida = 1
          AND sincronizada = 0;


        -- =========================================================
        -- Calculo de campos
        -- =========================================================

		declare @maxProforma int 
		select @maxProforma = Max(id) from #Proformas
		declare @i int = 1

		DECLARE @Longitud INT = 10;
		declare @Maxnumcom int;
	
		declare @tipo char(1);
		DECLARE @Año CHAR(4);
		DECLARE @NuevoNumcom VARCHAR(10);
		declare @NomSol char(50);
		declare @FechaJunta char(8);
		declare @codVendedor varchar(3)
		declare @codBodega varchar(3)
		declare @garantiaSino char(1)
		DECLARE @IdNumero INT;

		declare @idProforma UNIQUEIDENTIFIER
		
		while(@i <= @maxProforma)
		begin
			
			select @tipo = cast(pf.tipo as char(1)),  @Año = CAST(YEAR(pf.fechaVenta) AS CHAR(4)), @NomSol = cl.nombreCliente, @FechaJunta = REPLACE(CONVERT(VARCHAR(10), GETDATE(), 103), '/', ''), @codVendedor = pf.codigoVendedor, @idProforma = idProforma
			from #Proformas pf 
			inner join Cliente cl on cl.codigoCliente = pf.codigoCliente
			where pf.id = @i

			select @codBodega = Cod_Bodega from Batnicsa.dbo.inv_bodegaVendedor where Cod_Vendedor = @codVendedor

			SET @garantiaSino = '';

-- Verificas la existencia (SQL Server se detiene en la primera coincidencia que encuentre)
			IF EXISTS (
				SELECT 1 
				FROM #Proformas pf 
				INNER JOIN ProformaDetalle pfd ON pfd.idProforma = pf.idProforma
				INNER JOIN Modelo mol ON pfd.codigoModelo = mol.codigoModelo
				WHERE pf.id = @i AND mol.codigoLinea IN ('02', '01')
			)
			BEGIN
				SET @garantiaSino = '1';
			END

			SELECT @Maxnumcom = ISNULL(MAX(TRY_CAST(numcom AS INT)), 0)
            FROM Batnicsa.dbo.inv_salgen
            WHERE tipo = @tipo;


            SET @Maxnumcom = @Maxnumcom + 1;

			   SET @NuevoNumcom =
                RIGHT(
                    REPLICATE('0', 10) +
                    CAST(@Maxnumcom AS VARCHAR(10)),
                    10
                );

						INSERT INTO Batnicsa.dbo.inv_salgen
			(
			    año, sucursal, tipom,                                      -- 01-03
			    tipo, numcom, numref,                                     -- 04-06
			    nomsol, atencion, fecha,                                  -- 07-09
			    aplica, revertida, venta_bruta,                           -- 10-12
			    descuento, igv, ret_ir,                                   -- 13-15
			    ret_muni, venta_tot, venta_bruta_us,                      -- 16-18
			    descuento_us, igv_us, ret_ir_us,                          -- 19-21
			    ret_muni_us, venta_tot_us, tivta,                         -- 22-24
			    cod_clie, observa, cod_bod,                               -- 25-27
			    bod_destino, direccion, telefonos,                        -- 28-30
			    cod_vend, dias_ven, exenta_iva,                           -- 31-33
			    tasa, pdescto, ajuste,                                    -- 34-36
			    efectivo, efectivo_us, valcks,                            -- 37-39
			    banco, numcks, val_tarjeta,                               -- 40-42
			    banco_us, numcks_us, valcks_us,                           -- 43-45
			    no_tarjeta, tipo_tarjeta, descto,                         -- 46-48
			    reten, ret_dgi, consigna_sal,                             -- 49-51
			    consigna_ent, num_nc, val_nc,                             -- 52-54
			    tipo_precio, tipo_moneda, meses_ajuste,                   -- 55-57
			    fecha_ajuste, recomendado_por, editar_items_autoriza,     -- 58-60
			    garantia_sino, cuotas, periodo_cuota,                     -- 61-63
			    atendido_por, banco_transf_cs, banco_transf_cs_cta,       -- 64-66
			    banco_transf_cs_fecha, transf_cs, banco_transf_us,        -- 67-69
			    banco_transf_us_cta, banco_transf_us_fecha, transf_us,    -- 70-72
			    consignacion, fecha_vence, otros_cs,                      -- 73-75
			    otros_us, no_tarjeta_us, tipo_tarjeta_us,                 -- 76-78
			    val_tarjeta_us, nom_banco_Card_cs, banco_Card_cs_cta,     -- 79-81
			    nom_banco_Card_us, banco_Card_us_cta, usuario,             -- 82-84
			    fechahora, EditadoPor, AnuladoPor,                        -- 85-87
			    AutorizadoPor, NomAutorizadoPor, EntregadoPor,             -- 88-90
			    RecibidoPor, NumRef_Destino, TasaOficial                  -- 91-93
			)
			SELECT
			    @Año, '001', '001',                                      -- año, sucursal, tipom
			
			    @tipo, @NuevoNumcom, REPLICATE('0', 10),                 -- tipo, numcom, numref
			
			    @NomSol, ' ', @FechaJunta,                               -- nomsol, atencion, fecha
			
			    '*', ' ', pf.ventaTot,                                   -- aplica, revertida, venta_bruta
			
			    0, 0, 0,                                                  -- descuento, igv, ret_ir
			
			    0, ventaTot, 0,                                           -- ret_muni, venta_tot, venta_bruta_us
			
			    0, 0, 0,                                                  -- descuento_us, igv_us, ret_ir_us
			
			    0, 0, pf.tipoIva,                                         -- ret_muni_us, venta_tot_us, tivta
			
			    pf.codigoCliente, isnull(pf.Observacion, ''), @codBodega,             -- cod_clie, observa, cod_bod
			
			    '000', cli.direc_clie, cli.telefonos,                     -- bod_destino, direccion, telefonos
			
			    @codVendedor, cli.dias_ven, '2',                          -- cod_vend, dias_ven, exenta_iva
			
			    @Tasa, 0, ' ',                                             -- tasa, pdescto, ajuste
			
			    0, 0, 0,                                                   -- efectivo, efectivo_us, valcks
			
			    '', '', 0,                                                  -- banco, numcks, val_tarjeta
			
			    '', '', 0,                                                  -- banco_us, numcks_us, valcks_us
			
			    '', '', 0,                                                  -- no_tarjeta, tipo_tarjeta, descto
			
			    0, 0, '000000    ',                                       -- reten, ret_dgi, consigna_sal
			
			    '000000    ', '', 0,                                      -- consigna_ent, num_nc, val_nc
			
			    pf.codigoListaPrecio, '2', 0,                             -- tipo_precio, tipo_moneda, meses_ajuste
			
			    '', '', '',                                                -- fecha_ajuste, recomendado_por, editar_items_autoriza
			
			    @garantiaSino, 0, '',                                      -- garantia_sino, cuotas, periodo_cuota
			
			    '', '', '',                                                -- atendido_por, banco_transf_cs, banco_transf_cs_cta
			
			    '', 0, '',                                                 -- banco_transf_cs_fecha, transf_cs, banco_transf_us
			
			    '', '', 0,                                                  -- banco_transf_us_cta, banco_transf_us_fecha, transf_us
			
			    '0', '', 0,                                                 -- consignacion, fecha_vence, otros_cs
			
			    0, '', '',                                                  -- otros_us, no_tarjeta_us, tipo_tarjeta_us
			
			    0, '', '',                                                  -- val_tarjeta_us, nom_banco_Card_cs, banco_Card_cs_cta
			
			    '', '', '001',                                              -- nom_banco_Card_us, banco_Card_us_cta, usuario
			
			    GETDATE(), '', '',                                          -- fechahora, EditadoPor, AnuladoPor
			
			    '', '', '',                                                 -- AutorizadoPor, NomAutorizadoPor, EntregadoPor
			
			    '', '', @Tasa                                                -- RecibidoPor, NumRef_Destino, TasaOficial
			
			FROM #Proformas pf
			INNER JOIN Batnicsa.dbo.cmae02 cli
			    ON cli.codig_clie = pf.codigoCliente
			WHERE id = @i;

			SET @IdNumero = CAST(SCOPE_IDENTITY() AS INT);
			
			INSERT INTO Batnicsa.dbo.inv_saldet
			(
			    IdNumero, año, sucursal,                         -- 01-03
			    tipom, tipo, numcom,                             -- 04-06
			    codigo, cod_bod, cantidad,                       -- 07-09
			    bonificacion, precioc, preciov,                  -- 10-12
			    fecha, aplica, revertida,                        -- 13-15
			    imp_ven, des_ven, usuario,                       -- 16-18
			    preciov_us, imp_ven_us, des_ven_us,              -- 19-21
			    desart, cuentam, subctam,                        -- 22-24
			    ssctam, sssctam, cuentam_c,                      -- 25-27
			    subctam_c, ssctam_c, sssctam_c,                  -- 28-30
			    tipo_precio, referen, Serie,                     -- 31-33
			    num_garantia, ajuste, meses_ajuste,              -- 34-36
			    fecha_ajuste, singarantia, mes_garantia,         -- 37-39
			    ret_ir, ret_ir_us, ret_muni,                     -- 40-42
			    ret_muni_us                                       -- 43
			)
			SELECT
			
			    -- 01-03
			    @IdNumero,                         -- IdNumero
			    @Año,                      -- año
			    '001',                     -- sucursal
			
			    -- 04-06
			    '001',                     -- tipom
			    @tipo,                     -- tipo
			    @NuevoNumcom,              -- numcom
			
			    -- 07-09
			    pfd.codigoModelo,          -- codigo
			    @codBodega,                -- cod_bod
			    pfd.cantidad,              -- cantidad
			
			    -- 10-12
			    0,                         -- bonificacion
			    0,                         -- precioc
			    pfd.precioVenta,           -- preciov
			
			    -- 13-15
			    REPLACE(CONVERT(VARCHAR(10), pfd.fecha, 103), '/', ''), -- fecha
			    '*',                       -- aplica
			    ' ',                       -- revertida
			
			    -- 16-18
			   0, -- imp_ven
			    0,                              -- des_ven
			    '001',                          -- usuario
			
			    -- 19-21
			    0,                         -- preciov_us
			    0,                         -- imp_ven_us
			    0,                         -- des_ven_us
			
			    -- 22-24
			    mol.descripcion,                        -- desart
			    '0000',                    -- cuentam
			    '0000',                    -- subctam
			
			    -- 25-27
			    '0000',                    -- ssctam
			    '0000',                    -- sssctam
			    '0000',                    -- cuentam_c
			
			    -- 28-30
			    '0000',                    -- subctam_c
			    '0000',                    -- ssctam_c
			    '0000',                    -- sssctam_c
			
			    -- 31-33
			    pf.codigoListaPrecio,      -- tipo_precio
			    mol.codigo_vta,                        -- referen
			    '',                        -- Serie
			
			    -- 34-36
			    '',             -- num_garantia
			    '0',                       -- ajuste
			    0,                         -- meses_ajuste
			
			    -- 37-39
			    '',                        -- fecha_ajuste
			    '0',                       -- singarantia
			    0,                         -- mes_garantia
			
			    -- 40-42
			    0,                         -- ret_ir
			    0,                         -- ret_ir_us
			    0,                         -- ret_muni
			
			    -- 43
			    0                          -- ret_muni_us
			
			FROM ProformaDetalle pfd
			INNER JOIN #Proformas pf
			    ON pf.idProforma = pfd.idProforma
			inner join Modelo mol on mol.codigoModelo = pfd.codigoModelo
			WHERE pf.id = @i
			  AND pfd.valida = 1;


			 
			  UPDATE Proforma
				SET sincronizada = 1
				WHERE idProforma = @idProforma;

			set @i = @i + 1
		end

        COMMIT TRANSACTION;

        SELECT
            1 AS EstadoProcedure,
            'Proformas enviadas correctamente' AS Mensaje;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            -1 AS EstadoProcedure,
            ERROR_MESSAGE() AS Mensaje

    END CATCH;

END;

--select * from cmae02
--select * from inv_saldet
--select * from inv_precio_det

--select * from VendedoresDevice
--select * from ListaPrecio
--select * from Cliente
--select * from Vendedor
--select * from Modelo
--select * from linea
--select * from VendedoresNumProforma

--select * from Remision
--select * from RemisionDetalle
--Select * from Garantia
--delete from Remision
--delete from RemisionDetalle
--delete from Garantia

--select * from Proforma
--select * from ProformaDetalle
--exec spSendProformasToBatnicsa
--select * from ProformaDetalleGarantia

--exec spGetRemisionesFromBatnicsaDatabase @FechaRemision = '2026-07-23', @IdDevice = '192.168.1.1'


--insert into VendedoresDevice (idDevice, codigoVendedor, Activo) values('9890c01985bfa2b8', '001', 1)
--insert into VendedoresDevice (idDevice, codigoVendedor, Activo) values('43a9c22ced648683', '021', 1)
--insert into VendedoresNumProforma(NumeroProforma, codigoVendedor) values(500, '021')

--select * from Vendedor
update Vendedor set telefono = '8330-5183' where codigoVendedor = '021'

--select * from Vendedor
update Vendedor set telefono = '8920-5775' where codigoVendedor = '002'

--SELECT @@TRANCOUNT AS TransaccionesAbiertas;
--commit


