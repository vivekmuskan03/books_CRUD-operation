const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.json());

const FILE = 'books.json';

function readBooks() {
    try {
        return JSON.parse(fs.readFileSync(FILE, 'utf8'));
    } catch {
        return [];
    }
}

function writeBooks(books) {
    fs.writeFileSync(FILE, JSON.stringify(books, null, 2));
}

app.get('/books', (req, res) => {
    res.json(readBooks());
});

app.get('/books/available', (req, res) => {
    res.json(readBooks().filter(b => b.available));
});

app.post('/books', (req, res) => {
    const books = readBooks();
    const { title, author, available } = req.body;
    const newBook = {
        id: books.length ? books[books.length - 1].id + 1 : 1,
        title,
        author,
        available
    };
    books.push(newBook);
    writeBooks(books);
    res.json(newBook);
});

app.put('/books/:id', (req, res) => {
    const books = readBooks();
    const id = parseInt(req.params.id);
    const book = books.find(b => b.id === id);
    if(!book){
        return res.status(404).json({ error: 'Book not found' });
    }
    const { title, author, available } = req.body;
    if(title !== undefined){
         book.title = title;
    }
    if(author !== undefined){
         book.author = author;
    }
    if(available !== undefined){
        book.available = available;
    }
    writeBooks(books);
    res.json(book);
});

app.delete('/books/:id', (req, res) => {
    const books = readBooks();
    const id = parseInt(req.params.id);
    const index = books.findIndex(b => b.id === id);
    if(index === -1){
        return res.status(404).json({ error: 'Book not found' });
    }
    const deleted = books.splice(index, 1)[0];
    writeBooks(books);
    res.json(deleted);
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
