"""
Day 4 Exercises - Level 2: Intermediate """
class Student:
    def __init__(self, name, student_id):
        self.name = name
        self.student_id = student_id
        self.grades = []
    def add_grade(self,grade):
        self.grades.append(grade)
    def average_grade(self):
        if len(self.grades) == 0:
            return 0 
        return sum(self.grades) /len(self.grades)


print(" Student ")
student1 = Student("Yonas", "STU001")
student1.add_grade(80)
student1.add_grade(90)
student1.add_grade(70)
print(f"{student1.name}'s grades: {student1.grades}")
print(f"{student1.name}'s average grade: {student1.average_grade():.2f}")   


# Exercise 5: Product Class

class Product:
 
    def __init__(self, name, price, stock):
        self.name = name
        self.price = price
        self.stock = stock
 
    def sell(self, quantity):
        if quantity <= 0:
            print("Quantity to sell must be positive.")
        elif quantity > self.stock:
            print(f"Cannot sell {quantity} units. Only {self.stock} in stock.")
        else:
            self.stock -= quantity
            print(f"Sold {quantity} units of {self.name}. Remaining stock: {self.stock}")
 
    def restock(self, quantity):
        if quantity <= 0:
            print("Quantity to restock must be positive.")
        else:
            self.stock += quantity
            print(f"Restocked {quantity} units of {self.name}. New stock: {self.stock}")
 
 
print("      Product ")
product1 = Product("Notebook", 50, 100)
product1.sell(30)
product1.restock(20)
product1.sell(200)  


# Exercise 6: Encapsulation Practice (Account with private balance)


class Account:
 
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.__balance = balance  
 
    @property
    def balance(self):
        return self.__balance
 
    def deposit(self, amount):
        if amount <= 0:
            print("Deposit amount must be positive.")
            return
        self.__balance += amount
        print(f"Deposited {amount}. New balance: {self.__balance}")
 
    def withdraw(self, amount):
        if amount <= 0:
            print("Withdrawal amount must be positive.")
        elif amount > self.__balance:
            print("Insufficient funds.")
        else:
            self.__balance -= amount
            print(f"Withdrew {amount}. New balance: {self.__balance}")
 
 
print("Encapsulated Account ")
acc2 = Account("Dawit", 2000)
acc2.deposit(1000)
acc2.withdraw(500)
print(f"Current balance (via property): {acc2.balance}")
 