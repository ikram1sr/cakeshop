const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sql, poolPromise } = require('./db.js');
const verifyToken = require("./middleware/authMiddleware");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const authRoutes = require('./auth');
app.use('/api', authRoutes);

const path = require('path');
app.use('/image', express.static(path.join(__dirname, 'public/image')));



const PORT = process.env.PORT || 5000;
app.listen(PORT,() => console.log(`Server is running on port ${PORT}`));




// get products 

app.get('/api/products',  async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .query('SELECT * FROM [dbo].[Products]');

    // console.log(result.recordset); // utile en debug

    return res.status(200).json(result.recordset); 
  } catch (error) {
    console.error('GET /api/products error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error, try again',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

const multer = require("multer");

// config stockage
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "public/image"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const uploadProduct = multer({ storage: productStorage });

//insert product
app.post("/api/products",uploadProduct.single("Image"), async (req, res) => {
  try {
    const { Name, Category, Price} = req.body;
    const ImageURL = req.file ? `/image/${req.file.filename}` : null;
    if (!Name || !Category || !Price || !ImageURL) {
      return res.status(400).json({ message: "Tous les champs sont requis" });
    }

    const pool = await poolPromise;
    await pool.request()
      .input("Name", sql.NVarChar, Name)
      .input("Category", sql.NVarChar, Category)
      .input("Price", sql.Decimal(10, 2), Price)
      .input("ImageURL", sql.NVarChar, ImageURL)
      .query("INSERT INTO Products (Name, Category, Price, ImageURL) VALUES (@Name, @Category, @Price, @ImageURL)");

    res.status(201).json({ message: "Produit ajouté avec succès" });
  } catch (err) {
    console.error("POST /products error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

//modify product
app.put("/api/products/:id",verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, Category, Price, ImageURL } = req.body;

    const pool = await poolPromise;
    const result = await pool.request()
      .input("ProductID", sql.Int, id)
      .input("Name", sql.NVarChar, Name)
      .input("Category", sql.NVarChar, Category)
      .input("Price", sql.Decimal(10, 2), Price)
      .input("ImageURL", sql.NVarChar, ImageURL)
      .query(`
        UPDATE Products 
        SET Name = @Name, Category = @Category, Price = @Price, ImageURL = @ImageURL 
        WHERE ProductID = @ProductID
      `);

    if (result.rowsAffected[0] === 0)
      return res.status(404).json({ message: "Produit introuvable" });

    res.json({ message: "Produit modifié avec succès" });
  } catch (err) {
    console.error("PUT /products/:id error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

//delete product
app.delete("/api/products/:id",verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    const pool = await poolPromise;
    const result = await pool.request()
      .input("ProductID", sql.Int, id)
      .query("DELETE FROM Products WHERE ProductID = @ProductID");

    if (result.rowsAffected[0] === 0)
      return res.status(404).json({ message: "Produit introuvable" });

    res.json({ message: "Produit supprimé avec succès" });
  } catch (err) {
    console.error("DELETE /products/:id error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

const orderStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "public/uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const uploadOrder = multer({ storage: orderStorage });

// insert order
app.post('/api/orders', uploadOrder.single("image"), async (req, res) => {
      console.log("==== Requête reçue ====");
    console.log("Body:", req.body);
    console.log("Fichier:", req.file);

  const { name, phone, address, items } = req.body;
  const parsedItems = JSON.parse(items); // items envoyé en JSON string depuis frontend
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !phone || !address || !parsedItems || parsedItems.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Tous les champs et au moins un produit sont requis"
    });
  }

  try {
    const pool = await poolPromise;

    // Calcul du total
    let total = 0;
    for (let item of parsedItems) {
      const result = await pool.request()
        .input("Name", sql.NVarChar, item.productName) // chercher par nom
        .query("SELECT ProductID, Price FROM Products WHERE Name = @Name");

      if (result.recordset.length === 0) {
        return res.status(404).json({
          success: false,
          message: `Produit avec nom ${item.productName} introuvable`
        });
      }

      const { ProductID, Price } = result.recordset[0];
      total += Price * item.quantity;

      // stocker productId dans l’item pour l’utiliser plus tard
      item.productId = ProductID;
      item.unitPrice = Price;
    }

    // Insérer la commande dans Orders
    const orderResult = await pool.request()
      .input("Name", sql.NVarChar, name)
      .input("Phone", sql.NVarChar, phone)
      .input("Address", sql.NVarChar, address)
      .input("Image", sql.NVarChar, imagePath)
      .input("Total", sql.Decimal(10, 2), total)
      .query(
        "INSERT INTO Orders (Name, Phone, Address, Image, Total) OUTPUT INSERTED.OrderID VALUES (@Name, @Phone, @Address, @Image, @Total)"
      );

    const orderId = orderResult.recordset[0].OrderID;

    // Insérer les produits liés dans OrderItems
    for (let item of parsedItems) {
      await pool.request()
        .input("OrderID", sql.Int, orderId)
        .input("ProductID", sql.Int, item.productId)
        .input("Quantity", sql.Int, item.quantity)
        .input("UnitPrice", sql.Decimal(10, 2), item.unitPrice)
        .query(
          "INSERT INTO OrderItems (OrderID, ProductID, Quantity, UnitPrice) VALUES (@OrderID, @ProductID, @Quantity, @UnitPrice)"
        );
    }

    return res.status(201).json({
      success: true,
      message: "Commande enregistrée avec succès",
      orderId: orderId,
      total: total
    });

  } catch (error) {
    console.error("POST /api/orders error:", error);
    return res.status(500).json({
      success: false,
      message: "Erreur serveur, réessayez",
      error: error.message
    });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const pool = await poolPromise;

    const orders = await pool.request().query(`
      SELECT * FROM Orders ORDER BY OrderID DESC
    `);

    const items = await pool.request().query(`
      SELECT * FROM OrderItems
    `);

    const ordersWithItems = orders.recordset.map(order => ({
      ...order,
      items: items.recordset.filter(i => i.OrderID === order.OrderID)
    }));

    res.json(ordersWithItems);

  } catch (err) {
    console.error("GET /api/orders error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
