
create table inv_bodegaVendedor
(
	idBodegaVendedor int primary key identity(1,1),
	Cod_Bodega varchar(3),
	Cod_Vendedor varchar(3)
)

insert into inv_bodegaVendedor (Cod_Bodega, Cod_Vendedor) 
values
	('006','002'),
	('002','021'),
	('010','024'),
	('004', '010')

